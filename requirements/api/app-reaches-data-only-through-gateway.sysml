package AppReachesDataOnlyThroughGateway {
    private import Anima::*;
    private import Traceability::*;

    requirement appReachesDataOnlyThroughGateway {
        doc /* An App shall reach data only through the API gateway. */
        @FitnessFunction { trigger = Trigger::review; }
        @Source { kind = SourceKind::decision; decision = "unknown"; }
        @Characteristics { type = RequirementType::'constraint'; rationale = "The gateway is the one place that applies identity and limits to an App."; }
        subject sys : System;
    }

    satisfy appReachesDataOnlyThroughGateway by anima;

    verification def test_app_reaches_data_only_through_gateway {
        subject sys : System;
        objective { verify appReachesDataOnlyThroughGateway; }
    }
}
