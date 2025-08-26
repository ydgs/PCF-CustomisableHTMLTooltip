import { IInputs, IOutputs } from "./generated/ManifestTypes";
import * as React from "react";
import * as ReactDOM from "react-dom/client";
import { TooltipControl } from "./TooltipControl";

export class CustomHTMLTooltip implements ComponentFramework.StandardControl<IInputs, IOutputs> {
    private container: HTMLDivElement | null = null;
    private root: ReactDOM.Root | null = null;

    public init(
        context: ComponentFramework.Context<IInputs>,
        notifyOutputChanged: () => void,
        state: ComponentFramework.Dictionary,
        container: HTMLDivElement
    ): void {
        this.container = container;
        this.root = ReactDOM.createRoot(container);
    }

    public updateView(context: ComponentFramework.Context<IInputs>): void {
        if (!this.root) return;
        this.root.render(
            React.createElement(TooltipControl, {
                tooltipContent: context.parameters.tooltipContent.raw || "<b>This is a tooltip!</b>",
                placement: (context.parameters.placement.raw as 'top' | 'bottom' | 'left' | 'right') || "top",
                containerWidth: context.parameters.containerWidth?.raw || undefined,
                containerHeight: context.parameters.containerHeight?.raw || undefined,
                containerBgColor: context.parameters.containerBgColor?.raw || undefined,
                tooltipWidth: context.parameters.tooltipWidth?.raw || undefined,
                tooltipHeight: context.parameters.tooltipHeight?.raw || undefined,
                contentHeightAutoResizable: context.parameters.contentHeightAutoResizable?.raw !== false,
                containerX: context.parameters.containerX?.raw || undefined,
                containerY: context.parameters.containerY?.raw || undefined,
                arrowSize: context.parameters.arrowSize?.raw || undefined,
                arrowColor: context.parameters.arrowColor?.raw || undefined,
                tooltipOffset: context.parameters.tooltipOffset?.raw || undefined,
                borderWidth: context.parameters.borderWidth?.raw || undefined,
                borderColor: context.parameters.borderColor?.raw || undefined,
                borderStyle: context.parameters.borderStyle?.raw || undefined,
                borderRadius: context.parameters.borderRadius?.raw || undefined,
                shadowOffsetX: context.parameters.shadowOffsetX?.raw || undefined,
                shadowOffsetY: context.parameters.shadowOffsetY?.raw || undefined,
                shadowBlur: context.parameters.shadowBlur?.raw || undefined,
                shadowSpread: context.parameters.shadowSpread?.raw || undefined,
                shadowColor: context.parameters.shadowColor?.raw || undefined,
                transitionDuration: context.parameters.transitionDuration?.raw || undefined,
                animationType: context.parameters.animationType?.raw || undefined,
                animationDirection: context.parameters.animationDirection?.raw || undefined,
                hoverDelay: context.parameters.hoverDelay?.raw || undefined,
                hideDelay: context.parameters.hideDelay?.raw || undefined,
                paddingTop: context.parameters.paddingTop?.raw || undefined,
                paddingRight: context.parameters.paddingRight?.raw || undefined,
                paddingBottom: context.parameters.paddingBottom?.raw || undefined,
                paddingLeft: context.parameters.paddingLeft?.raw || undefined,
            })
        );
    }

    public getOutputs(): IOutputs {
        return {};
    }

    public destroy(): void {
        if (this.root) {
            this.root.unmount();
        }
    }
}
