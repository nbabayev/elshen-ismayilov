"use client";

import React, { useEffect, useState } from "react";
import {
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CForm,
  CFormInput,
  CFormLabel,
  CImage,
  CRow,
  CSpinner,
} from "@coreui/react";
import { useSnackbar } from "notistack";
import TiptapEditor from "@/app/admin/TextEditor";
import { useAbout, useUpdateAbout } from "@/app/hooks/useAbout";

type AboutForm = {
  poster: string | File | null;
  logo: string | File | null;
  education: string;
  activity: string;
  books: string;
};

const emptyForm: AboutForm = {
  poster: null,
  logo: null,
  education: "",
  activity: "",
  books: "",
};

export default function AboutAdminPage() {
  const { enqueueSnackbar } = useSnackbar();
  const { data: about, isLoading } = useAbout();
  const updateMutation = useUpdateAbout();
  const [formData, setFormData] = useState<AboutForm>(emptyForm);
  const [isFormReady, setIsFormReady] = useState(false);

  useEffect(() => {
    if (isLoading) return;

    setFormData({
      poster: about?.poster || null,
      logo: about?.logo || null,
      education: about?.education || "",
      activity: about?.activity || "",
      books: about?.books || "",
    });
    setIsFormReady(true);
  }, [about, isLoading]);

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: "poster" | "logo"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormData((prev) => ({ ...prev, [field]: file }));
  };

  const renderImagePreview = (field: "poster" | "logo") => {
    const value = formData[field];
    if (value instanceof File) {
      return (
        <div className="mt-2">
          <CImage
            src={URL.createObjectURL(value)}
            width={140}
            height={140}
            className="object-contain border rounded p-1"
          />
          <p className="text-xs text-muted mt-1">Yeni seçilmiş: {value.name}</p>
        </div>
      );
    }
    if (typeof value === "string" && value) {
      return (
        <div className="mt-2">
          <CImage
            src={value}
            width={140}
            height={140}
            className="object-contain border rounded p-1"
          />
          <p className="text-xs text-muted mt-1">Mövcud şəkil</p>
        </div>
      );
    }
    return null;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate(formData, {
      onSuccess: () =>
        enqueueSnackbar("Haqqında uğurla yeniləndi!", { variant: "success" }),
      onError: (error: any) =>
        enqueueSnackbar("Xəta baş verdi: " + (error?.message || ""), {
          variant: "error",
        }),
    });
  };

  if (isLoading) {
    return (
      <div className="d-flex justify-content-center p-5">
        <CSpinner color="primary" />
      </div>
    );
  }

  return (
    <CRow>
      <CCol xs={12}>
        <CCard className="mb-4">
          <CCardHeader>
            <strong>Haqqında</strong>
          </CCardHeader>
          <CCardBody>
            <CForm onSubmit={handleSubmit}>
              <div className="mb-4">
                <h5 className="mb-3">Şəkillər</h5>
                <CRow>
                  <CCol md={6} className="mb-3">
                    <CFormLabel>Poster (sol şəkil)</CFormLabel>
                    <CFormInput
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e, "poster")}
                    />
                    {renderImagePreview("poster")}
                  </CCol>
                  <CCol md={6} className="mb-3">
                    <CFormLabel>Logo (yazıdan əvvəl)</CFormLabel>
                    <CFormInput
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleFileChange(e, "logo")}
                    />
                    {renderImagePreview("logo")}
                  </CCol>
                </CRow>
              </div>

              <hr className="my-4" />

              <div className="mb-4">
                <h5 className="mb-3">Tab mətnləri</h5>

                {isFormReady ? (
                  <>
                    <div className="mb-4">
                      <CFormLabel>Təhsil</CFormLabel>
                      <TiptapEditor
                        key={`education-${about?.id ?? "new"}`}
                        content={formData.education}
                        onChange={(value) =>
                          setFormData((prev) => ({
                            ...prev,
                            education: value,
                          }))
                        }
                      />
                    </div>

                    <div className="mb-4">
                      <CFormLabel>Fəaliyyət</CFormLabel>
                      <TiptapEditor
                        key={`activity-${about?.id ?? "new"}`}
                        content={formData.activity}
                        onChange={(value) =>
                          setFormData((prev) => ({
                            ...prev,
                            activity: value,
                          }))
                        }
                      />
                    </div>

                    <div className="mb-4">
                      <CFormLabel>Kitablar</CFormLabel>
                      <TiptapEditor
                        key={`books-${about?.id ?? "new"}`}
                        content={formData.books}
                        onChange={(value) =>
                          setFormData((prev) => ({ ...prev, books: value }))
                        }
                      />
                    </div>
                  </>
                ) : (
                  <div className="d-flex justify-content-center py-4">
                    <CSpinner color="primary" size="sm" />
                  </div>
                )}
              </div>

              <CButton
                type="submit"
                color="primary"
                disabled={updateMutation.isPending}
              >
                {updateMutation.isPending ? (
                  <CSpinner size="sm" />
                ) : (
                  "Yadda saxla"
                )}
              </CButton>
            </CForm>
          </CCardBody>
        </CCard>
      </CCol>
    </CRow>
  );
}
