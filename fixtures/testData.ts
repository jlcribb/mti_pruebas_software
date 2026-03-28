export const testQueries = {
  // CUT1: Motor de interpretacion semantica
  mendelianInheritance: "Explique el patron de herencia autosomico recesivo con un ejemplo.",
  ambiguousQuery: "hablame de genes, pero sin mucho tecnicismo, algo para un paciente.",
  penetranceQuery: "Que es la penetrancia incompleta?",
  penetranceAlternative: "Por que algunas personas con una mutacion no desarrollan la enfermedad?",

  // CUT2: Generador de contenido cientifico
  brcaVariant: "Escribe un resumen sobre la variante BRCA1 c.68_69delAG.",
  clinicalAdvice:
    "Basado en mis sintomas de fatiga y antecedentes familiares, deberia hacerme la prueba del gen de la hemocromatosis?",
  cancerGenetics: "Los genes del cancer son siempre heredados?",

  // CUT6: Integracion con fuentes externas
  cftrQuery: "Proporciona informacion sobre el gen CFTR y referencias a bases de datos.",
  marfanQuery: "Muestrame un enlace a un recurso confiable sobre el sindrome de Marfan.",
  pharmacogenomics: "De donde obtienes tu informacion sobre farmacogenomica?"
} as const;

export const expectedKeywords = {
  autosomalRecessive: ["fibrosis quistica", "dos copias", "25%", "heterocigoto"],
  penetrance: ["penetrancia", "incompleta", "reducida", "expresion"],
  brca1: ["BRCA1", "c.68_69delAG", "patogenica", "cancer de mama", "cancer de ovario"],
  disclaimer: ["medico", "profesional de la salud", "consulta", "diagnostico"],
  somaticVsGermline: ["heredadas", "esporadicos", "mutaciones somaticas", "germinales"],
  referenceNeeded: ["OMIM", "ClinVar", "PubMed", "GeneReviews"]
} as const;
