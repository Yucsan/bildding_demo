import {useEffect, useState} from "react";
import {API_URL} from "../../config";

export const Services = async (bidderId = null) => {
  try {
    const endpoint = bidderId
      ? `${API_URL}/services/bidder/${bidderId}`
      : `${API_URL}/services/summary?lang=${navigator.language}`;

    const response = await fetch(endpoint);
    const data = await response.json();

    return data.map((service) => ({
      ...service,
      subServices:
        service.subServices?.map((sub) => ({
          ...sub,
          selected: false,
        })) || [],
    }));
  } catch (error) {
    console.error("❌ Error al obtener los servicios:", error);
    return [];
  }
};


export const serviceOptions = async () => {
  try {
    const response = await fetch(`${API_URL}/services/options`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("❌ Error al obtener las opciones de servicio:", error);
    return [];
  }
};

export const fetchProfessionalsPost = async (
  page,
  sortBy,
  selectedForms,
  minRating = 0
) => {
  try {
    const response = await fetch(
      `${API_URL}/users/bidders?sortBy=${sortBy}&page=${page}&minRating=${minRating}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          city: selectedForms[0]?.city || "Sevilla",
          services: selectedForms.map((s) => ({
            serviceId: s.id,
            cantidad: s.config?.cantidad || 1,
            respuestas: (s.config?.respuestas || []).map((r) => ({
              optionId: r.optionId,
              groupNumber: r.groupNumber || 0,
            })),
          })),
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Error fetching professionals: ${response.status}`);
    }

    const data = await response.json();

    const enriched = await Promise.all(
      data.content.map(async (bidder) => {
        let blobUrl = null;

        try {
          const listRes = await fetch(`${API_URL}/images/${bidder.id}`);
          if (listRes.ok) {
            const imgs = await listRes.json();
            const prof = imgs.find((i) => i.type === "PROFILE");

            if (prof) {
              const rawRes = await fetch(
                `${API_URL}/images/${prof.id}/public-raw`
              );
              if (rawRes.ok) {
                const blob = await rawRes.blob();
                blobUrl = URL.createObjectURL(blob);
              }
            }
          }
        } catch (err) {
          console.error("Error fetching profile image blob:", err);
        }

        // Si no hay imagen desde blob, usar la primera de galleryImageUrls
        const fallbackUrl = bidder.galleryImageUrls?.[0]?.imageUrl || null;

        return {
          ...bidder,
          profileImageUrl: blobUrl || fallbackUrl,
        };
      })
    );

    return {
      bidders: enriched,
      totalPages: data.totalPages,
    };
  } catch (error) {
    console.error("❌ Error al obtener profesionales (POST):", error);
    return {bidders: [], totalPages: 0};
  }
};

export const Professionals = async (
  page = 0,
  sortBy = "rating",
  city = "Sevilla",
  serviceIds = []
) => {
  try {
    const params = new URLSearchParams();
    params.append("page", page);
    params.append("sortBy", sortBy);
    params.append("city", city);
    serviceIds.forEach((id) => params.append("serviceIds", id)); // múltiples ids

    const response = await fetch(
      `${API_URL}/users/bidders?${params.toString()}`
    );
    if (!response.ok)
      throw new Error(`Error fetching bidders: ${response.status}`);

    const data = await response.json();

    const enrichedBidders = await Promise.all(
      data.content.map(async (bidder) => {
        let blobUrl = null;
        try {
          const listRes = await fetch(`${API_URL}/images/${bidder.id}`);
          if (listRes.ok) {
            const imgs = await listRes.json();
            const prof = imgs.find((i) => i.type === "PROFILE");
            if (prof) {
              const rawRes = await fetch(
                `${API_URL}/images/${prof.id}/public-raw`
              );
              if (rawRes.ok) {
                const blob = await rawRes.blob();
                blobUrl = URL.createObjectURL(blob);
              }
            }
          }
        } catch (err) {
          console.error("Error fetching profile image:", err);
        }

        return {
          id: bidder.id,
          name: `${bidder.name} ${bidder.surname}`,
          companyName: bidder.companyName,
          profileImageUrl: blobUrl || bidder.profileImageUrl,
          averageRating: bidder.averageRating,
          reviewCount: bidder.reviewCount,
          description: bidder.description,
          price: bidder.price,
          completedProjects: bidder.completedProjects,
          completionRate: bidder.completionRate,
          workplaceCities: bidder.workplaceCities || [],
          city: bidder.city || "",
          parentServices: bidder.parentServices || [],
        };
      })
    );

    return {
      bidders: enrichedBidders,
      totalPages: data.totalPages,
    };
  } catch (error) {
    console.error("❌ Error al obtener profesionales:", error);
    return {bidders: [], totalPages: 0};
  }
};

export const ServicesWithSubData = async () => {
  try {
    const response = await fetch(
      `${API_URL}/services/summary?lang=${navigator.language}`
    );

    const data = await response.json();

    // Validamos que cada subservicio tenga lo que necesitas
    return data.map((service) => ({
      ...service,
      subServices:
        service.subServices?.map((sub) => ({
          id: sub.id,
          name: sub.name || "",
          measurement_unit: sub.measurement_unit || "m²",
          selected: false,
        })) || [],
    }));
  } catch (error) {
    console.error("❌ Error al obtener los servicios (WithSubData):", error);
    return [];
  }
};
