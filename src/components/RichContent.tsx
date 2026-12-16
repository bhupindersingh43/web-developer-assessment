import { createElement, type ComponentType } from "react";
import PromoBanner, { type PromoBannerProps } from "./PromoBanner";

interface PropsByType {
  promoBanner: PromoBannerProps;
}

const registry: { [K in keyof PropsByType]: ComponentType<PropsByType[K]> } = {
  promoBanner: PromoBanner,
};

export type RichContentItem<K extends keyof PropsByType = keyof PropsByType> = {
  [T in K]: {
    id: string;
    type: T;
    afterRow: number;
    props: PropsByType[T];
  };
}[K];

export default function RichContent<K extends keyof PropsByType>({
  item,
}: {
  item: RichContentItem<K>;
}) {
  const Component = registry[item.type];
  return createElement<PropsByType[K]>(Component, item.props);
}
