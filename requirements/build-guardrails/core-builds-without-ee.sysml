package CoreBuildsWithoutEe {
    private import Anima::*;
    private import Traceability::*;

    requirement coreBuildsWithoutEe {
        doc /* The core shall build and pass its checks when the directory ee/ is removed. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "unknown"; }
        @Characteristics { type = RequirementType::'constraint'; rationale = "The open source core must stand alone, or the openness is only a claim."; }
        subject sys : System;
    }

    satisfy coreBuildsWithoutEe by anima;

    verification def test_core_builds_without_ee {
        subject sys : System;
        objective { verify coreBuildsWithoutEe; }
    }
}
