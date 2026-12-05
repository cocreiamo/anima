package GatewayExposesOnlyQueriesAndCommands {
    private import Anima::*;
    private import Traceability::*;

    requirement gatewayExposesOnlyQueriesAndCommands {
        doc /* The API gateway shall expose only the objects of the schemas queries and commands. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "unknown"; }
        @Characteristics { type = RequirementType::'interface'; rationale = "What is published is chosen by placing it there, and a context's own tables stay private."; }
        subject sys : System;
    }

    satisfy gatewayExposesOnlyQueriesAndCommands by anima;

    verification def test_gateway_exposes_only_queries_and_commands {
        subject sys : System;
        objective { verify gatewayExposesOnlyQueriesAndCommands; }
    }
}
