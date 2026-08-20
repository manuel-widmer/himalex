import { createLink } from "@tanstack/react-router";
import type {LinkComponent} from "@tanstack/react-router";

export const Link: LinkComponent<"a"> = createLink("a");
