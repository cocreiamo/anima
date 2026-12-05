package ContextsMeetOnlyThroughPublishedObjects {
    private import Anima::*;
    private import Traceability::*;

    requirement contextsMeetOnlyThroughPublishedObjects {
        doc /* A context shall use another context only through objects in the schemas queries or commands. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "unknown"; }
        @Characteristics { type = RequirementType::'constraint'; rationale = "Only what a context publishes is stable enough for another to depend on."; }
        subject sys : System;
    }

    satisfy contextsMeetOnlyThroughPublishedObjects by anima;

    verification def test_contexts_meet_only_through_published_objects {
        subject sys : System;
        objective { verify contextsMeetOnlyThroughPublishedObjects; }
    }
}
