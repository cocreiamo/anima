package OneImagePerRelease {
    private import Anima::*;
    private import Traceability::*;

    requirement oneImagePerRelease {
        doc /* Each release shall produce exactly one container image. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "2026-12-03-anima-always-runs-as-one-container-image"; }
        @Characteristics { type = RequirementType::'constraint'; rationale = "One image is one thing to sign, scan, copy and run."; }
        subject sys : System;
    }

    satisfy oneImagePerRelease by anima;

    verification def test_one_image_per_release {
        subject sys : System;
        objective { verify oneImagePerRelease; }
    }
}
