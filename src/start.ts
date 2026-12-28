import "./style.css";
import { mountLayout } from "./layout";
import { mountReadiness } from "./readiness";

mountLayout("start");
mountReadiness(document.getElementById("readiness-widget"));
