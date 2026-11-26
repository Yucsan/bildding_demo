import { SESSION_KEYS } from "../constants/ServiceConstants";
import { ServicesWithSubData } from "../components/services/Data";

export const buildCloneData = async (project) => {
  const allServices = await ServicesWithSubData();

const mappedServices = project.services.map((svc) => {
  let subServiceId = svc.serviceId;
  let subServiceMatch = null;
  let parentId = null;
  let name = "";
  let parentName = "";
  let measurement_unit = "m²";

  for (const s of allServices) {
    const match = s.subServices?.find((sub) => sub.id === subServiceId);
    if (match) {
      subServiceMatch = match;
      parentId = s.id;
      name = match.name;
      parentName = s.name;
      measurement_unit = match.measurement_unit || "m²";
      break;
    }
  }

    return {
      id: subServiceId,
      parentId,
      name: name || "Sin nombre",
      parentName: parentName || "Sin categoría",
      measurement_unit,
      config: {
        cantidad: svc.measurement || "",
        respuestas: svc.respuestas || [],
      },
    };
  });

  const selectedSubServicesMap = mappedServices.reduce((acc, form) => {
    if (!acc[form.parentId]) acc[form.parentId] = [];
    acc[form.parentId].push({ id: form.id, selected: true });
    return acc;
  }, {});

  sessionStorage.setItem(SESSION_KEYS.projectId, project.id);
  sessionStorage.setItem(SESSION_KEYS.projectName, project.title);
  sessionStorage.setItem(SESSION_KEYS.selectedForms, JSON.stringify(mappedServices));
  sessionStorage.setItem(SESSION_KEYS.selectedSubServices, JSON.stringify(selectedSubServicesMap));
};
