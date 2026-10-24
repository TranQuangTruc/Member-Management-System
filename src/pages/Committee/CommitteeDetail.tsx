import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./Committee.css";
import Input from "../../components/Input/Input";
import Status from "../../components/Status/Status";
import Button from "../../components/Button/Button";
import avatar from "../../assets/images/committee-member-avatar.png";
import {
  getCommitteeMember,
  emptyCommitteeMemberForm,
  type CommitteeMemberFormState,
} from "../../data/committee.mock";

type SectionProps = {
  title: string;
  modifier?: string;
  children: React.ReactNode;
};

/* Hiển thị một nhóm thông tin trong card chi tiết. */
const Section: React.FC<SectionProps> = ({
  title,
  modifier = "",
  children,
}) => (
  <section className={`cmd-section ${modifier}`.trim()}>
    <h2 className="cmd-section-title">{title}</h2>

    <div className="cmd-section-card">
      <div className="cmd-section-body">{children}</div>
    </div>
  </section>
);

type Field = {
  name: string;
  label: string;
  value: string;
  required?: boolean;
};

/* Trường chỉ đọc không cập nhật dữ liệu. */
const ignoreChange = () => {};

/* Tạo các trường thông tin chỉ đọc từ dữ liệu hội viên. */
const renderFields = (fields: Field[]) =>
  fields.map((field) => (
    <Input
      name={field.name}
      key={field.label}
      label={field.label}
      value={field.value}
      required={field.required}
      readOnly
      onChange={ignoreChange}
      position="left"
    />
  ));

/* Hiển thị thông tin chi tiết của hội viên theo ID trên URL. */
const CommitteeDetail: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const member: CommitteeMemberFormState =
    getCommitteeMember(id) ?? emptyCommitteeMemberForm;

  const personalFields: Field[] = [
    {
      name: "loginCode",
      label: "Mã đăng nhập",
      value: member.loginCode,
      required: true,
    },
    { name: "cardCode", label: "Mã thẻ", value: member.cardCode },
    {
      name: "fullName",
      label: "Họ và tên",
      value: member.fullName,
      required: true,
    },
    { name: "dateOfBirth", label: "Ngày sinh", value: member.dateOfBirth },
    {
      name: "gender",
      label: "Giới tính",
      value: member.gender === "female" ? "Nữ" : "Nam",
    },
    { name: "phone", label: "Số điện thoại", value: member.phone },
    { name: "email", label: "Email", value: member.email, required: true },
  ];
  const organisationFields: Field[] = [
    {
      name: "organisationName",
      label: "Tên đơn vị",
      value: member.organisationName,
    },
    {
      name: "organisationRole",
      label: "Chức vụ",
      value: member.organisationRole,
    },
  ];
  const positionFields: Field[] = [
    {
      name: "position",
      label: "Chức vụ",
      value: member.position,
      required: true,
    },
    {
      name: "terms",
      label: "Nhiệm kỳ",
      value: member.terms.join("     "),
      required: true,
    },
  ];
  const accountFields: Field[] = [
    { name: "loginInfo", label: "Thông tin đăng nhập", value: member.loginInfo },
  ];

  return (
    <div className="cmd">
      <div className="cmd-card">
        <h1 className="cmd-title">Chi tiết ban chấp hành</h1>

        <div className="cmd-columns">
          <Section
            title="1. Thông tin cá nhân"
            modifier="cmd-section-personal"
          >
            {renderFields(personalFields)}

            <div className="cmd-row cmd-row-avatar">
              <span className="cmd-label">Ảnh đại diện</span>

              <img
                className="cmd-avatar"
                src={member.avatar || avatar}
                alt="Ảnh đại diện hội viên"
              />
            </div>
          </Section>

          <div className="cmd-column cmd-column-right">
            <Section title="2. Thông tin đơn vị">
              {renderFields(organisationFields)}
            </Section>

            <Section title="3. Chức vụ hội" modifier="cmd-section-term">
              {renderFields(positionFields)}
            </Section>

            <Section title="4. Thông tin tài khoản">
              {renderFields(accountFields)}

              <div className="cmd-row cmd-row-status">
                <span className="cmd-label">Tình trạng hoạt động</span>

                <Status
                  text={
                    member.activityStatus === "inactive"
                      ? "Ngưng hoạt động"
                      : "Đang hoạt động"
                  }
                  status={member.activityStatus === "inactive" ? "error" : "success"}
                />
              </div>
            </Section>
          </div>
        </div>

        <div className="cmd-actions">
          <Button
            text="Đóng"
            primary={false}
            hover
            onClick={() => navigate("/customers")}
          />
        </div>
      </div>
    </div>
  );
};

export default CommitteeDetail;
