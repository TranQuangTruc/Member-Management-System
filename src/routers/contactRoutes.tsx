
import type { RouteObject } from "react-router-dom";

import Contact from "../pages/Contact/Contact";
import ContactEdit from "../pages/Contact/ContactEdit";

export const contactRoutes: RouteObject[] = [
  {
    path: "settings/contact",
    element: <Contact />,
    handle: {
      breadcrumbs: [
        { label: "Cài đặt", to: "/settings" },
        { label: "Liên hệ", to: "/settings/contact" },
      ],
    },
  },
  {
    path: "settings/contact/edit",
    element: <ContactEdit />,
    handle: {
      breadcrumbs: [
        { label: "Cài đặt", to: "/settings" },
        { label: "Liên hệ", to: "/settings/contact" },
        { label: "Chỉnh sửa" },
      ],
    },
  },
];
