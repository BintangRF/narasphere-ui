import { createElement } from "react";
import Introduction from "./pages/Introduction";
import Installation from "./pages/Installation";
import Theming from "./pages/Theming";
import Customizing from "./pages/Customizing";
import Language from "./pages/Language";
import FormPage from "./pages/form/FormPage";
import FormFieldsPage from "./pages/form/FormFieldsPage";
import CustomFieldPage from "./pages/form/CustomFieldPage";
import FormActionsPage from "./pages/form/FormActionsPage";
import WithoutFormPage from "./pages/form/WithoutFormPage";
import ErrorHandling from "./pages/ErrorHandling";
import ButtonPage from "./pages/ButtonPage";
import CardPage from "./pages/CardPage";
import AlertPage from "./pages/AlertPage";
import DialogPage from "./pages/DialogPage";
import ToastPage from "./pages/ToastPage";
import ComponentDoc from "./pages/ComponentDoc";
import { componentDocs } from "./content/components";
import { displayDocs } from "./content/displayDocs";
import { humanize } from "./humanize";

const docPages = (section) =>
  [...componentDocs, ...displayDocs]
    .filter((d) => d.section === section)
    .map((doc) => ({
      path: `/components/${doc.slug}`,
      title: humanize(doc.title),
      component: () => createElement(ComponentDoc, { doc }),
    }));

export const sections = [
  {
    title: "Getting Started",
    items: [
      { path: "/", title: "Introduction", component: Introduction },
      { path: "/installation", title: "Installation", component: Installation },
      { path: "/theming", title: "Theming", component: Theming },
      { path: "/customizing", title: "Customizing", component: Customizing },
      { path: "/language", title: "Language", component: Language },
      {
        path: "/error-handling",
        title: "Error handling",
        component: ErrorHandling,
      },
    ],
  },
  // Guide about forms. It comes before the component groups on purpose: it is
  // reading material, not a list of components.
  {
    title: "Building Forms",
    items: [
      { path: "/form", title: "Form", component: FormPage },
      { path: "/form/fields", title: "Form Fields", component: FormFieldsPage },
      {
        path: "/form/custom-field",
        title: "Custom Field",
        component: CustomFieldPage,
      },
      {
        path: "/form/actions",
        title: "Form Actions",
        component: FormActionsPage,
      },
      {
        path: "/form/without-form",
        title: "Without Form",
        component: WithoutFormPage,
      },
    ],
  },

  // Component groups, named after what the component does. A component page
  // joins a group through its `section` field (see the docs content files).
  {
    title: "Actions",
    items: [
      { path: "/components/button", title: "Button", component: ButtonPage },
      ...docPages("Actions"),
    ],
  },
  { title: "Inputs", items: docPages("Inputs") },
  { title: "Dropdowns", items: docPages("Dropdowns") },
  { title: "Selection Controls", items: docPages("Selection Controls") },
  { title: "Sliders & Rating", items: docPages("Sliders & Rating") },
  { title: "Date & Time", items: docPages("Date & Time") },
  {
    title: "Feedback",
    items: [
      { path: "/components/alert", title: "Alert", component: AlertPage },
      { path: "/components/dialog", title: "Dialog", component: DialogPage },
      { path: "/components/toast", title: "Toast", component: ToastPage },
      ...docPages("Feedback"),
    ],
  },
  {
    title: "Display",
    items: [
      { path: "/components/card", title: "Card", component: CardPage },
      ...docPages("Display"),
    ],
  },
  { title: "Charts", items: docPages("Charts") },
  { title: "Navigation", items: docPages("Navigation") },
  { title: "Tables", items: docPages("Tables") },
];

export const routes = sections.flatMap((s) => s.items);

// Old addresses that moved: Theme (Light & Dark) is part of the Theming page now.
export const redirects = {
  "/components/theme": "/theming#dark-mode",
};
