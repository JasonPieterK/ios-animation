import React from "react";
import { FloatingSheetEngine, FloatingSheetScaledProps } from "../01-floating-sheet-scaled/FloatingSheetScaled";
import { values } from "./values";

export type PageSheetProps = FloatingSheetScaledProps;

/** SHT-05: full-width sheet rises; the page behind scales back to 0.93, rounds and dims. No bounce. */
export function PageSheet(props: PageSheetProps) {
  return <FloatingSheetEngine v={values} {...props} />;
}
