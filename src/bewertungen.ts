import "./style.css";
import { mountLayout } from "./layout";
import { mountResults } from "./results";
mountLayout("bewertungen");
mountResults(document.getElementById("tad-results"));
