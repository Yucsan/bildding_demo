import React, {useEffect, useState, useContext} from "react";
import {useSearchParams, useLocation, useParams} from "react-router-dom";
import {
  Box,
  CircularProgress,
  Container,
  Pagination,
  Typography,
} from "@mui/material";

import HideOnScroll from "../../Toolbar";
import Footer from "../../Footer";
import Login from "../../login/Login";

import {API_URL} from "../../../config";
import {AuthContext} from "../../../context/AuthContext";

import BidderProjectDetail from "../bidderDetailComponents/BidderProjectDetail";
import {useTranslation} from "react-i18next";

const BidderWaitingResponse = () => {
  const {auth, setAuth} = useContext(AuthContext);
  const {t} = useTranslation();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [quote, setQuote] = useState(null);

  const {id: projectId} = useParams();

  const location = useLocation();
  // estado para login
  const [loginOpen, setLoginOpen] = useState(false);
  const [loginRole, setLoginRole] = useState("BIDDER");
  const [reload, setReload] = useState(0);

  // capturamos ?role=CLIENT o BIDDER de la URL
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const roleFromUrl = params.get("role");
    if (roleFromUrl === "CLIENT" || roleFromUrl === "BIDDER") {
      setLoginRole(roleFromUrl);
    }
  }, [location.search]);

  const currentProject = projects[0];

  const handleLoginSuccess = () => {
    setLoginOpen(false);
    setReload((r) => r + 1); // recarga los datos tras login
  };

  useEffect(() => {
    if (!auth.token) {
      setLoginOpen(true);
      return;
    }

    setLoading(true);
    (async () => {
      try {
        const headers = {Authorization: `Bearer ${auth.token}`};

        if (projectId) {
          // ——————————————
          // 1) Vengo de un email de bidder => cargo sólo ese proyecto
          const res = await fetch(`${API_URL}/projects/${projectId}`, {
            headers,
          });
          if (res.status === 403) {
            setLoginOpen(true);
            return;
          }
          const proj = await res.json();
          setProjects([proj]);
        } else {
          // ——————————————
          // 2) Acceso normal desde la app => cargo lista de pendientes
          const userRes = await fetch(`${API_URL}/users/me`, {
            headers,
          });
          const user = await userRes.json();

          const pendRes = await fetch(
            `${API_URL}/projects/by-bidder/${user.id}/pending`,
            {headers}
          );
          if (pendRes.status === 403) {
            setLoginOpen(true);
            return;
          }
          const data = await pendRes.json();
          setProjects(data.filter((p) => p.status === "PENDING_BIDDER"));
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    })();
  }, [auth.token, projectId, reload]);

  useEffect(() => {
    const fetchQuote = async () => {
      if (!currentProject?.selectedBidderId) return;

      try {
        const token = localStorage.getItem("token");
        const response = await fetch(
          `${API_URL}/projects/${currentProject.id}/selected-bidder-quote`,
          {
            headers: {Authorization: `Bearer ${token}`},
          }
        );

        if (!response.ok) throw new Error("No se pudo obtener la cotización");

        const data = await response.json();
        setQuote(data);
      } catch (error) {
        console.warn("Cotización no disponible:", error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchQuote();
  }, [currentProject]);

  if (loginOpen) {
    return (
      <Login
        open={true}
        onClose={() => setLoginOpen(false)}
        onSuccess={handleLoginSuccess}
        role={loginRole}
      />
    );
  }

  if (loading) {
    return (
      <Box p={4} display="flex" justifyContent="center" alignItems="center">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
      <Box sx={{pt: 12}}>
        <HideOnScroll hasBanner={false} />
        <Container maxWidth="xl">

          {loading ? (
            <CircularProgress />
          ) : projects.length === 0 ? (
            <Typography align="center">
              {t("bidderWaitingResponse_no_proyect_for_resp")}
            </Typography>
          ) : (
            <BidderProjectDetail project={projects[0]} quote={quote} />
          )}
        </Container>
        <Footer />
      </Box>
    </>
  );
};

export default BidderWaitingResponse;
