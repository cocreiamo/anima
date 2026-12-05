package EeFilesCarryTheirOwnLicence {
    private import Anima::*;
    private import Traceability::*;

    requirement eeFilesCarryTheirOwnLicence {
        doc /* Every file under ee/ shall carry the licence LicenseRef-PolyForm-Free-Trial-1.0.0. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "2026-12-03-ee-takes-the-polyform-free-trial-licence"; }
        @Characteristics { type = RequirementType::'constraint'; rationale = "The enterprise part is outside the open licence and says so on each file."; }
        subject sys : System;
    }

    satisfy eeFilesCarryTheirOwnLicence by anima;

    verification def test_ee_files_carry_their_own_licence {
        subject sys : System;
        objective { verify eeFilesCarryTheirOwnLicence; }
    }
}
