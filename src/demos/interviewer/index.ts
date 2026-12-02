import type { DemoFactory } from "../core/types";
import { createInterviewDemo, type InterviewState } from "../shared/interview";

const demo: DemoFactory<InterviewState> = () => createInterviewDemo(false);

export default demo;
