"""Tests for the Reference Multilateral Obligation & Receivable Clearing Engine."""

import pytest

from engine.clearing_engine import (
    ClearingValidationError,
    RegisteredInstrument,
    run_multilateral_clearing,
)


def test_classic_maria_joao_eduardo_triangle():
    """Maria owes Joao R$ 100, Joao owes Eduardo R$ 100, Eduardo owes Maria R$ 100.
    100% of all R$ 300 in obligations is cleared with zero cash movement.
    """
    instruments = [
        RegisteredInstrument("T1", "promissory_note", "Maria", "Joao", 100_00),
        RegisteredInstrument("T2", "check", "Joao", "Eduardo", 100_00),
        RegisteredInstrument("T3", "duplicata", "Eduardo", "Maria", 100_00),
    ]
    report = run_multilateral_clearing(instruments)
    assert report.total_registered_face_cents == 300_00
    assert report.total_extinguished_face_cents == 300_00
    assert report.total_residual_face_cents == 0
    assert report.compression_ratio_bps == 10_000
    for agent in report.agents:
        assert agent.residual_payables_face_cents == 0
        assert agent.residual_receivables_face_cents == 0
        assert agent.cleared_present_in_cents == agent.cleared_present_out_cents == 100_00


def test_public_private_precatorio_haircut_and_partial_duplicata():
    """Cross-clearing involving tax debt to the Union, a Federal Precatorio
    with an authorized 10% early-settlement haircut, an accepted Duplicata,
    and a Promissory Note.
    """
    instruments = [
        RegisteredInstrument("TAX-1", "tax_liability", "Maria", "Uniao", 90_000_00),
        RegisteredInstrument(
            "PREC-1",
            "precatorio",
            "Uniao",
            "Eduardo",
            100_000_00,
            haircut_bps=1000,
            max_accepted_haircut_bps=1200,
        ),
        RegisteredInstrument("DUP-1", "duplicata", "Eduardo", "Joao", 120_000_00),
        RegisteredInstrument("PROM-1", "promissory_note", "Joao", "Maria", 90_000_00),
    ]
    report = run_multilateral_clearing(instruments)
    assert report.total_registered_face_cents == 400_000_00
    # 90k + 100k (at 90k PV) + 90k (of 120k) + 90k = 370k extinguished!
    assert report.total_extinguished_face_cents == 370_000_00
    assert report.total_discount_cents == 10_000_00
    assert report.total_residual_face_cents == 30_000_00
    assert report.compression_ratio_bps == 9250  # 92.50%

    by_id = {s.instrument_id: s for s in report.settlements}
    assert by_id["TAX-1"].residual_face_cents == 0
    assert by_id["PREC-1"].extinguished_face_cents == 100_000_00
    assert by_id["PREC-1"].cleared_present_cents == 90_000_00
    assert by_id["PREC-1"].discount_cents == 10_000_00
    assert by_id["DUP-1"].extinguished_face_cents == 90_000_00
    assert by_id["DUP-1"].residual_face_cents == 30_000_00
    assert by_id["PROM-1"].residual_face_cents == 0


def test_proportional_cross_clearing_across_agents_x_y_z():
    """Agent A owes X R$ 60,000 and owes Y R$ 40,000. Both X and Y owe Z,
    and Z owes A R$ 50,000. Proportional fairness abates X by R$ 30,000 (50%)
    and Y by R$ 20,000 (50%) rather than starving one creditor.
    """
    instruments = [
        RegisteredInstrument("AX", "duplicata", "Agent_A", "Agent_X", 60_000_00),
        RegisteredInstrument("AY", "promissory_note", "Agent_A", "Agent_Y", 40_000_00),
        RegisteredInstrument("XZ", "duplicata", "Agent_X", "Agent_Z", 60_000_00),
        RegisteredInstrument("YZ", "check", "Agent_Y", "Agent_Z", 40_000_00),
        RegisteredInstrument("ZA", "duplicata", "Agent_Z", "Agent_A", 50_000_00),
    ]
    report = run_multilateral_clearing(instruments, tranches=20)
    by_id = {s.instrument_id: s for s in report.settlements}
    assert by_id["ZA"].extinguished_face_cents == 50_000_00
    assert by_id["AX"].extinguished_face_cents == 30_000_00
    assert by_id["AY"].extinguished_face_cents == 20_000_00


def test_unauthorized_haircut_is_strictly_protected():
    """If a title's required market haircut exceeds the creditor's authorized
    ceiling, the engine refuses to clear that title at a loss.
    """
    instruments = [
        RegisteredInstrument(
            "P1",
            "precatorio",
            "Uniao",
            "Maria",
            10_000_00,
            haircut_bps=1500,
            max_accepted_haircut_bps=500,  # Maria only authorized up to 5%
        ),
        RegisteredInstrument("T1", "tax_liability", "Maria", "Uniao", 10_000_00),
    ]
    report = run_multilateral_clearing(instruments)
    assert report.total_extinguished_face_cents == 0
    assert not report.settlements[0].eligible


def test_validation_rejects_invalid_inputs():
    with pytest.raises(ClearingValidationError):
        RegisteredInstrument("BAD", "unknown", "A", "B", 100)
    with pytest.raises(ClearingValidationError):
        RegisteredInstrument("SELF", "check", "A", "A", 100)
    with pytest.raises(ClearingValidationError):
        RegisteredInstrument("NEG", "check", "A", "B", -50)
    with pytest.raises(ClearingValidationError):
        RegisteredInstrument("BOOL", "check", "A", "B", True)  # type: ignore
    with pytest.raises(ClearingValidationError):
        RegisteredInstrument("HC", "check", "A", "B", 100, haircut_bps=True)  # type: ignore
    with pytest.raises(ClearingValidationError):
        RegisteredInstrument("HC2", "check", "A", "B", 100, haircut_bps=10_000)
    with pytest.raises(ClearingValidationError):
        RegisteredInstrument("EMPTY_ID", "check", "", "B", 100)


def test_empty_clearing_batch():
    report = run_multilateral_clearing([])
    assert report.total_registered_face_cents == 0
    assert report.total_eligible_face_cents == 0
    assert report.total_cleared_present_cents == 0
    assert report.total_extinguished_face_cents == 0
    assert report.total_discount_cents == 0
    assert report.total_residual_face_cents == 0
    assert report.compression_ratio_bps == 0
    assert report.settlements == ()
    assert report.agents == ()


def test_duplicate_instrument_id_raises():
    instruments = [
        RegisteredInstrument("DUP", "check", "A", "B", 100_00),
        RegisteredInstrument("DUP", "duplicata", "B", "C", 200_00),
    ]
    with pytest.raises(ClearingValidationError, match="duplicate instrument_id"):
        run_multilateral_clearing(instruments)


def test_invalid_tranches_raises():
    instruments = [
        RegisteredInstrument("T1", "check", "A", "B", 100_00),
    ]
    with pytest.raises(ClearingValidationError, match="tranches must be between"):
        run_multilateral_clearing(instruments, tranches=0)
    with pytest.raises(ClearingValidationError, match="tranches must be between"):
        run_multilateral_clearing(instruments, tranches=101)



def test_disconnected_agents_zero_flow():
    """Agents with no debt cycles or isolated instruments should record zero clearance and zero residual balance errors."""
    instruments = [
        RegisteredInstrument("ISO-1", "check", "Isolated_A", "Isolated_B", 50_000_00),
    ]
    report = run_multilateral_clearing(instruments)
    assert report.total_registered_face_cents == 50_000_00
    assert report.total_cleared_present_cents == 0
    assert report.total_extinguished_face_cents == 0
    assert report.total_residual_face_cents == 50_000_00
    assert report.compression_ratio_bps == 0
    
    agents_by_name = {a.agent: a for a in report.agents}
    assert "Isolated_A" in agents_by_name
    assert "Isolated_B" in agents_by_name
    assert agents_by_name["Isolated_A"].cleared_present_in_cents == 0
    assert agents_by_name["Isolated_B"].cleared_present_out_cents == 0
