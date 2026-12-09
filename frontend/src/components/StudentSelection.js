import { createContext, useContext, useState } from "react";
import { Alert, Box, Button, ButtonGroup, Checkbox, Stack } from "@mui/material";
import { useRequest } from "../hooks/useRequest";
import { StudentFormDialog } from "./AddStudent";

const StudentSelectionContext = createContext(null);

export const sortStudentsByRollNo = (students) =>
  [...students].sort(
    (a, b) =>
      String(a.class_div?.division ?? "").localeCompare(
        String(b.class_div?.division ?? ""),
      ) || Number(a.roll_no) - Number(b.roll_no),
  );

export function StudentSelectionProvider({ students, setStudents, children }) {
  const [selectedIds, setSelectedIds] = useState([]);
  const [deleteError, setDeleteError] = useState("");
  const [editingStudentId, setEditingStudentId] = useState(null);
  const { request, isLoading } = useRequest();

  const toggleStudent = (studentId, checked) => {
    setSelectedIds((current) =>
      checked
        ? current.includes(studentId) ? current : [...current, studentId]
        : current.filter((id) => id !== studentId),
    );
  };

  const toggleStudents = (visibleStudents, checked) => {
    const visibleIds = visibleStudents.map((student) => student.id);
    setSelectedIds((current) => checked
      ? [...new Set([...current, ...visibleIds])]
      : current.filter((id) => !visibleIds.includes(id)));
  };

  const deleteSelected = async () => {
    if (!selectedIds.length || isLoading) return;
    setDeleteError("");
    try {
      await request("delete", "/api/student/bulk-delete", { ids: selectedIds });
      setStudents((current) => current.filter((student) => !selectedIds.includes(student.id)));
      setSelectedIds([]);
    } catch (error) {
      setDeleteError(
        error.response?.data?.Error || "Could not delete the selected students.",
      );
    }
  };

  const editingStudent = students.find((student) => student.id === editingStudentId);
  const saveStudent = (updatedStudent) => {
    setStudents((current) =>
      current.map((student) => student.id === updatedStudent.id ? updatedStudent : student),
    );
    setEditingStudentId(null);
    setSelectedIds([]);
  };

  return (
    <StudentSelectionContext.Provider
      value={{ selectedIds, toggleStudent, toggleStudents, deleteSelected, isLoading }}
    >
      <Stack spacing={1} sx={{ mb: 1, minHeight: 48 }}>
        {deleteError && <Alert severity="error">{deleteError}</Alert>}
        <Box sx={{ display: "flex", justifyContent: "flex-end", minHeight: 36 }}>
          {selectedIds.length > 0 && (
            <ButtonGroup variant="outlined" size="small" aria-label="Selected student actions">
            {selectedIds.length === 1 && (
              <Button
                onClick={() => setEditingStudentId(selectedIds[0])}
              >
                Edit Student
              </Button>
            )}
            <Button
              color="error"
              onClick={deleteSelected}
              disabled={isLoading}
            >
              {isLoading ? "Deleting…" : `Delete Selected (${selectedIds.length})`}
            </Button>
            </ButtonGroup>
          )}
        </Box>
      </Stack>
      {editingStudent && (
        <StudentFormDialog
          open
          student={editingStudent}
          onClose={() => setEditingStudentId(null)}
          onSaved={saveStudent}
        />
      )}
      {children}
    </StudentSelectionContext.Provider>
  );
}

export function StudentSelectionCheckbox({ studentId }) {
  const selection = useContext(StudentSelectionContext);
  if (!selection) return null;
  return (
    <Checkbox
      size="small"
      checked={selection.selectedIds.includes(studentId)}
      onChange={(event) => selection.toggleStudent(studentId, event.target.checked)}
      inputProps={{ "aria-label": "Select student" }}
    />
  );
}

export function StudentSelectAllCheckbox({ students }) {
  const selection = useContext(StudentSelectionContext);
  if (!selection) return null;
  const visibleIds = students.map((student) => student.id);
  const selectedCount = visibleIds.filter((id) => selection.selectedIds.includes(id)).length;
  return (
    <Checkbox
      size="small"
      checked={visibleIds.length > 0 && selectedCount === visibleIds.length}
      indeterminate={selectedCount > 0 && selectedCount < visibleIds.length}
      onChange={(event) => selection.toggleStudents(students, event.target.checked)}
      inputProps={{ "aria-label": "Select all visible students" }}
    />
  );
}
