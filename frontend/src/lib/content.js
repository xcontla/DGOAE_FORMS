// Textos institucionales compartidos.

export const PRIVACY_NOTICE_TITLE =
  "Aviso de Privacidad Simplificado de la Dirección de Apoyo Técnico de la Dirección General de Orientación y Atención Educativa de la UNAM";

export const PRIVACY_NOTICE_TEXT =
  "La Dirección General de Orientación y Atención Educativa (en adelante DGOAE) de la Universidad Nacional Autónoma de México, por conducto de la Dirección de Apoyo Técnico, recaba datos personales para el registro y administración de solicitudes de servicios y programas administrados por la DGOAE. Se realizarán transferencias de datos personales de conformidad con las finalidades establecidas por cada programa y servicios administrados por estas áreas universitarias. Podrá ejercer sus derechos ARCO en la Unidad de Transparencia de la UNAM, o a través de la Plataforma Nacional de Transparencia.";

export const PRIVACY_LINKS = {
  transparency: "https://www.plataformadetransparencia.org.mx/",
  dgoae: "https://www.dgoae.unam.mx/",
  fullNotice: "https://www.dgoae.unam.mx/dgoae/AvisosdePrivacidad/ApoyoTecnico_integral.pdf",
};

const REGISTRATION_NOTICE =
  "La Dirección General de Orientación y Atención Educativa (en adelante DGOAE) de la Universidad Nacional Autónoma de México, por conducto de la Dirección de Orientación Educativa, Dirección de Apoyo Técnico y el Centro de Orientación Educativa y el Departamento de Orientación Especializada, recaba datos personales para el registro y administración de solitudes de servicios y programas administrados por la DGOAE. Se realizarán transferencias de datos personales de conformidad con las finalidades establecidas por cada programa de orientación educativa por esta área universitaria. Podrá ejercer sus derechos ARCO en la Unidad de Transparencia de la UNAM, o a través de la Plataforma Nacional de Transparencia (http://www.plataformadetransparencia.org.mx/). El aviso de privacidad integral se puede consultar en la sección Aviso de Privacidad de nuestro sitio web http://www.dgoae.unam.mx/";

const textQuestion = (questionText) => ({
  questionText,
  questionType: "text",
  options: [],
  required: true,
});

/** Plantillas para crear formularios nuevos. */
export const TEMPLATES = [
  {
    key: "blank",
    title: "En Blanco",
    image: "forms-blank",
    form: {
      name: "Documento Sin título",
      description: "Agrega una Descripción",
      isEncrypted: true,
      questions: [
        { questionText: "Escribe una pregunta", questionType: "radio", options: [{ optionText: "Opción 1" }], required: false },
      ],
    },
  },
  {
    key: "registration",
    title: "Registro Simple",
    image: "contact",
    form: {
      name: "Registro Simple",
      description: REGISTRATION_NOTICE,
      isEncrypted: true,
      questions: [textQuestion("Nombre Completo"), textQuestion("Correo electrónico"), textQuestion("Número de Cuenta")],
    },
  },
];
