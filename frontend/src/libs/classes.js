// "ABC" is a combined view that shows every grade-10 division at once.
export const COMBINED_CLASS = "ABC";

export const isCombinedClass = (classe) =>
  String(classe || "").toUpperCase() === COMBINED_CLASS;

export const divisionInClass = (division, classe) => {
  if (!division || !classe) return false;
  const d = String(division).trim().toUpperCase();
  const c = String(classe).trim().toUpperCase();
  return isCombinedClass(c) ? c.includes(d) : c === d;
};

export const isStudentInClass = (student, classe) =>
  divisionInClass(student?.class_div?.division, classe);
