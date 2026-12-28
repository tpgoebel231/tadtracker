import "./style.css";
import { mountLayout } from "./layout";
import { mountForm } from "./form";
mountLayout("bewerten");
mountForm(document.getElementById("tad-form"));
