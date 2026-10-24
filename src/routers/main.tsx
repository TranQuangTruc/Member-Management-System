
import { createBrowserRouter } from "react-router-dom";

import LoginScreen from "../layouts/LoginScreen/LoginScreen";
import MainScreen from "../layouts/MainScreen/MainScreen";

import Home from "../pages/Home/Home";
import Calendar from "../pages/Calendar/Calendar";
import MembershipFee from "../pages/MembershipFee/MembershipFee";
import Sponsor from "../pages/Sponsor/Sponsor";
import Notification from "../pages/Notification/Notification";
import Activity from "../pages/Activity/Activity";
import MembershipLevel from "../pages/MembershipLevel/MembershipLevel";
import User from "../pages/User/User";
import Categorie from "../pages/Categorie/Categorie";
import Club from "../pages/Club/Club";
import Profile from "../pages/Profile/Profile";

import CustomerLayout from "../pages/CustomerLayout/CustomerLayout";
import Member from "../pages/CustomerLayout/Member/Member";
import BusinessCustomer from "../pages/CustomerLayout/BusinessCustomer/BusinessCustomer";
import IndividualCustomer from "../pages/CustomerLayout/IndividualCustomer/IndividualCustomer";
import Partner from "../pages/CustomerLayout/Partner/Partner";

import EnterpriseCreate from "../pages/Enterprise/EnterpriseCreate";
import EnterpriseDetail from "../pages/Enterprise/EnterpriseDetail";
import EnterpriseEdit from "../pages/Enterprise/EnterpriseEdit";
import IndividualCreate from "../pages/Individual/IndividualCreate";

import CommitteeDetail from "../pages/Committee/CommitteeDetail";
import CommitteeCreate from "../pages/Committee/CommitteeCreate";
import CommitteeEdit from "../pages/Committee/CommitteeEdit";

import PartnerCreate from "../pages/PartnerCreate/PartnerCreate";
import SponsorHistory from "../pages/SponsorHistory/SponsorHistory";
import PartnerCreateDetail from "../pages/PartnerCreate/PartnerCreateDetail";

import IndividualDetail from "../pages/Individual/IndividualDetail";
import IndividualEdit from "../pages/Individual/IndividualEdit";

import ForgotPassword from "../pages/ForgotPassword/ForgotPassword";
import Oops from "../pages/Oops/Oops";
import FeeHistory from "../pages/FeeHistory/FeeHistory";

const requireAuth = () => {
  const token = localStorage.getItem("token");

  if (!token) {
    window.location.assign("/login");
  }

  return null;
};

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <LoginScreen />,
  },
  {
    path: "/forgot-password",
    element: <ForgotPassword />,
  },
  {
    path: "/",
    element: <MainScreen />,
    // loader: requireAuth,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "clubs",
        element: <Club />,
      },

      // Khach hang va doi tac
      {
        path: "customers",
        element: <CustomerLayout />,
        children: [
          {
            index: true,
            element: <Member />,
            handle: {
              breadcrumbs: [
                { label: "Khách hàng và đối tác", to: "/customers" },
                { label: "Ban chấp hành" },
              ],
            },
          },
          {
            path: "enterprise",
            element: <BusinessCustomer />,
            handle: {
              breadcrumbs: [
                { label: "Khách hàng và đối tác", to: "/customers" },
                { label: "Khách hàng doanh nghiệp" },
              ],
            },
          },
          {
            path: "individual",
            element: <IndividualCustomer />,
            handle: {
              breadcrumbs: [
                { label: "Khách hàng và đối tác", to: "/customers" },
                { label: "Khách hàng cá nhân" },
              ],
            },
          },
          {
            path: "partners",
            element: <Partner />,
          },
        ],
      },

      // Chi tiet ban chap hanh
      {
        path: "customers/committee-members/create",
        element: <CommitteeCreate />,
        handle: {
          breadcrumbs: [
            { label: "Khách hàng và đối tác", to: "/customers" },
            { label: "Ban chấp hành", to: "/customers" },
            { label: "Thêm mới" },
          ],
        },
      },
      {
        path: "customers/committee-members/:id/sponsor-history",
        element: <SponsorHistory type="committee" />,
        handle: {
          breadcrumbs: [
            { label: "Khách hàng và đối tác", to: "/customers" },
            { label: "Ban chấp hành", to: "/customers" },
            { label: "Lịch sử tài trợ" },
          ],
        },
      },
      {
        path: "customers/committee-members/:id/fee-history",
        element: <FeeHistory variant="committee" />,
        handle: {
          breadcrumbs: [
            { label: "Khách hàng và đối tác", to: "/customers" },
            { label: "Ban chấp hành", to: "/customers" },
            { label: "Lịch sử đóng hội phí" },
          ],
        },
      },
      {
        path: "customers/committee-members/:id/edit",
        element: <CommitteeEdit />,
        handle: {
          breadcrumbs: [
            { label: "Khách hàng và đối tác", to: "/customers" },
            { label: "Ban chấp hành", to: "/customers" },
            { label: "Chỉnh sửa" },
          ],
        },
      },
      {
        path: "customers/committee-members/:id",
        element: <CommitteeDetail />,
        handle: {
          breadcrumbs: [
            { label: "Khách hàng và đối tác", to: "/customers" },
            { label: "Ban chấp hành", to: "/customers" },
            { label: "Chi tiết" },
          ],
        },
      },

      // Doi tac
      {
        path: "customers/partners/create",
        element: <PartnerCreate />,
      },
      {
        path: "customers/partners/:id/sponsor-history",
        element: <SponsorHistory type="partner" />,
        handle: {
          breadcrumbs: [
            { label: "Khách hàng và đối tác", to: "/customers" },
            { label: "Đối tác", to: "/customers/partners" },
            { label: "Lịch sử tài trợ" },
          ],
        },
      },
      {
        path: "customers/partners/:id/detail",
        element: <PartnerCreateDetail />,
        handle: {
          breadcrumbs: [
            { label: "Khách hàng và đối tác", to: "/customers" },
            { label: "Đối tác", to: "/customers/partners" },
            { label: "Chi tiết" },
          ],
        },
      },
      {
        path: "customers/partners/:id/fee-history",
        element: <FeeHistory variant="partner" />,
        handle: {
          breadcrumbs: [
            { label: "Khách hàng và đối tác", to: "/customers" },
            { label: "Đối tác", to: "/customers/partners" },
            { label: "Lịch sử đóng hội phí" },
          ],
        },
      },
      {
        path: "customers/partners/:id/edit",
        element: <PartnerCreateDetail />,
        handle: {
          breadcrumbs: [
            { label: "Khách hàng và đối tác", to: "/customers" },
            { label: "Đối tác", to: "/customers/partners" },
            { label: "Chỉnh sửa" },
          ],
        },
      },

      {
        path: "customers/enterprise/new",
        element: <EnterpriseCreate />,
        handle: {
          breadcrumbs: [
            { label: "Khách hàng và đối tác", to: "/customers" },
            {
              label: "Khách hàng doanh nghiệp",
              to: "/customers/enterprise",
            },
            { label: "Thêm mới" },
          ],
        },
      },
      {
        path: "customers/enterprise/:id",
        element: <EnterpriseDetail />,
        handle: {
          breadcrumbs: [
            { label: "Khách hàng và đối tác", to: "/customers" },
            {
              label: "Khách hàng doanh nghiệp",
              to: "/customers/enterprise",
            },
            { label: "Chi tiết" },
          ],
        },
      },
      {
        path: "customers/enterprise/:id/edit",
        element: <EnterpriseEdit />,
        handle: {
          breadcrumbs: [
            { label: "Khách hàng và đối tác", to: "/customers" },
            {
              label: "Khách hàng doanh nghiệp",
              to: "/customers/enterprise",
            },
            { label: "Chỉnh sửa" },
          ],
        },
      },
      {
        path: "customers/enterprise/:id/sponsor-history",
        element: <SponsorHistory type="enterprise" />,
        handle: {
          breadcrumbs: [
            { label: "Khách hàng và đối tác", to: "/customers" },
            {
              label: "Khách hàng doanh nghiệp",
              to: "/customers/enterprise",
            },
            { label: "Lịch sử tài trợ" },
          ],
        },
      },
      {
        path: "customers/enterprise/:id/fee-history",
        element: <FeeHistory variant="enterprise" />,
        handle: {
          breadcrumbs: [
            { label: "Khách hàng và đối tác", to: "/customers" },
            {
              label: "Khách hàng doanh nghiệp",
              to: "/customers/enterprise",
            },
            { label: "Lịch sử đóng hội phí" },
          ],
        },
      },
      {
        path: "customers/individual/new",
        element: <IndividualCreate />,
        handle: {
          breadcrumbs: [
            { label: "Khách hàng và đối tác", to: "/customers" },
            {
              label: "Khách hàng doanh nghiệp",
              to: "/customers/individual",
            },
            { label: "Thêm mới" },
          ],
        },
      },
      {
        path: "customers/individual/:id",
        element: <IndividualDetail />,
        handle: {
          breadcrumbs: [
            { label: "Khách hàng và đối tác", to: "/customers" },
            { label: "Khách hàng cá nhân", to: "/customers/individual" },
            { label: "Chi tiết" },
          ],
        },
      },
      {
        path: "customers/individual/:id/edit",
        element: <IndividualEdit />,
        handle: {
          breadcrumbs: [
            { label: "Khách hàng và đối tác", to: "/customers" },
            { label: "Khách hàng cá nhân", to: "/customers/individual" },
            { label: "Chỉnh sửa" },
          ],
        },
      },
      {
        path: "customers/individual/:id/sponsor-history",
        element: <SponsorHistory type="individual" />,
        handle: {
          breadcrumbs: [
            { label: "Khách hàng và đối tác", to: "/customers" },
            { label: "Khách hàng cá nhân", to: "/customers/individual" },
            { label: "Lịch sử tài trợ" },
          ],
        },
      },
      {
        path: "customers/individual/:id/fee-history",
        element: <FeeHistory variant="individual" />,
        handle: {
          breadcrumbs: [
            { label: "Khách hàng và đối tác", to: "/customers" },
            { label: "Khách hàng cá nhân", to: "/customers/individual" },
            { label: "Lịch sử đóng hội phí" },
          ],
        },
      },

      // Cac trang chuc nang khac
      {
        path: "activities",
        element: <Activity />,
      },
      {
        path: "membership-fees",
        element: <MembershipFee />,
      },
      {
        path: "sponsors",
        element: <Sponsor />,
      },
      {
        path: "notifications",
        element: <Notification />,
      },
      {
        path: "calendar",
        element: <Calendar />,
      },

      // Cai dat
      {
        path: "settings/membership-levels",
        element: <MembershipLevel />,
      },
      {
        path: "settings/users",
        element: <User />,
      },
      {
        path: "settings/categories",
        element: <Categorie />,
      },
    ],
  },
  {
    path: "/profile",
    element: <Profile />,
    handle: {
      breadcrumbs: [
        { label: "Trang chủ", to: "/" },
        { label: "Thông tin cơ bản" },
      ],
    },
  },
  {
    path: "*",
    element: <Oops />,
  },
]);
