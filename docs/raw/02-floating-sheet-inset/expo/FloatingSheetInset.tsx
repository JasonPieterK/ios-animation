import React from "react";
import { FloatingSheetEngine, FloatingSheetScaledProps } from "../01-floating-sheet-scaled/FloatingSheetScaled";
import { values } from "./values";

export type FloatingSheetInsetProps = FloatingSheetScaledProps;

/** ANIM-02: page stays put and only dims; shorter floating card. */
export function FloatingSheetInset(props: FloatingSheetInsetProps) {
  return <FloatingSheetEngine v={values} {...props} />;
}
