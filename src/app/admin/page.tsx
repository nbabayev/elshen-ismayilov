"use client";

import React, { useEffect, useState } from "react";
import {
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CRow,
  CWidgetStatsF,
  CSpinner,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilMediaPlay, cilNotes, cilBook, cilImage } from "@coreui/icons";

type Stats = { videos: number; articles: number; books: number; gallery: number };

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/admin/stats");
        const json = await res.json();
        if (!cancelled && json?.success) {
          setStats(json.data);
        }
      } catch (e) {
        console.error(e);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = (n?: number) =>
    loading ? <CSpinner size="sm" /> : String(n ?? 0);

  return (
    <>
      <CRow className="mb-4">
        <CCol sm={6} lg={3}>
          <CWidgetStatsF
            className="mb-4"
            color="primary"
            icon={<CIcon icon={cilMediaPlay} height={24} />}
            value={value(stats?.videos)}
            title="Videolar"
          />
        </CCol>
        <CCol sm={6} lg={3}>
          <CWidgetStatsF
            className="mb-4"
            color="info"
            icon={<CIcon icon={cilNotes} height={24} />}
            value={value(stats?.articles)}
            title="Məqalələr"
          />
        </CCol>
        <CCol sm={6} lg={3}>
          <CWidgetStatsF
            className="mb-4"
            color="warning"
            icon={<CIcon icon={cilBook} height={24} />}
            value={value(stats?.books)}
            title="Kitablar"
          />
        </CCol>
        <CCol sm={6} lg={3}>
          <CWidgetStatsF
            className="mb-4"
            color="danger"
            icon={<CIcon icon={cilImage} height={24} />}
            value={value(stats?.gallery)}
            title="Qalereya"
          />
        </CCol>
      </CRow>

      <CRow>
        <CCol xs={12}>
          <CCard className="mb-4">
            <CCardHeader>
              <strong>Xoş gəlmisiniz!</strong>
            </CCardHeader>
            <CCardBody>
              <p>
                Admin panelinizə xoş gəlmisiniz. Sol menyudan idarəetmə
                bölmələrinə keçə bilərsiniz.
              </p>
            </CCardBody>
          </CCard>
        </CCol>
      </CRow>
    </>
  );
}
