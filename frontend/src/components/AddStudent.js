import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  TextField,
} from "@mui/material";
import { PersonAdd } from "@mui/icons-material";
import { useEffect, useState } from "react";
import { useRequest } from "../hooks/useRequest";

const selectableSubjects = [
  "Math", "Hindi", "French", "Sci", "HS", "Painting", "HC", "AI", "IT",
];
const coScholasticSubjects = [
  "PE", "Yoga", "NSS", "MA", "Comp", "WE", "ATL", "Art", "Music", "SD",
];
const scholasticExams = ["PT1", "PT2", "PT3", "MT", "PB1", "PB2", "IMA", "IPO", "ISE"];
const defaultChoices = ["Math", "Hindi", "Sci", ""];

function choicesFromStudent(student) {
  const selected = selectableSubjects.filter((subject) =>
    student?.marks?.some(
      (mark) =>
        mark.subject?.sub === subject &&
        scholasticExams.includes(mark.exam?.abbreviation) &&
        Number(mark.score) !== -1000,
    ),
  );
  const choices = selected.slice(0, 4);
  for (const subject of defaultChoices.slice(0, 3)) {
    if (choices.length >= 3) break;
    if (!choices.includes(subject)) choices.push(subject);
  }
  while (choices.length < 3) {
    const available = selectableSubjects.find((subject) => !choices.includes(subject));
    if (!available) break;
    choices.push(available);
  }
  if (choices.length < 4) choices.push("");
  return choices.slice(0, 4);
}

export function StudentFormDialog({ open, onClose, className, student, onSaved }) {
  const [rollNo, setRollNo] = useState("");
  const [firstName, setFirstName] = useState("");
  const [surname, setSurname] = useState("");
  const [subjectChoices, setSubjectChoices] = useState(defaultChoices);
  const [formError, setFormError] = useState("");
  const { request, isLoading } = useRequest();
  const isEditing = Boolean(student);

  useEffect(() => {
    if (!open) return;
    setRollNo(student ? String(student.roll_no) : "");
    setFirstName(student?.first_name ?? "");
    setSurname(student?.surname ?? "");
    setSubjectChoices(student ? choicesFromStudent(student) : defaultChoices);
    setFormError("");
  }, [open, student]);

  const close = () => {
    setFormError("");
    onClose();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const parsedRollNo = Number(rollNo);
    if (!Number.isInteger(parsedRollNo) || parsedRollNo < 0) {
      setFormError("Enter a valid roll number.");
      return;
    }
    if (!firstName.trim() || !surname.trim()) {
      setFormError("Enter the student's first name and surname.");
      return;
    }

    const academicSubjects = ["English", "SS", ...subjectChoices.filter(Boolean)];
    if (new Set(academicSubjects).size !== academicSubjects.length) {
      setFormError("Each subject can only be selected once.");
      return;
    }

    const studentData = {
      roll_no: parsedRollNo,
      first_name: firstName.trim(),
      surname: surname.trim(),
      subjects: academicSubjects,
    };

    try {
      if (isEditing) {
        const response = await request(
          "patch",
          `/api/student/${student.id}`,
          studentData,
        );
        onSaved?.(response.data);
      } else {
        const response = await request("post", "/api/add-students", {
          sheets: [
            {
              class_name: className,
              excel_data: [
                {
                  no: parsedRollNo,
                  first_name: firstName.trim(),
                  surname: surname.trim(),
                  subjects: [...academicSubjects, ...coScholasticSubjects],
                },
              ],
            },
          ],
        });
        if (response.data.message === "No new students.") {
          setFormError("A student with this name already exists.");
          return;
        }
        onSaved?.();
      }
      close();
    } catch (requestError) {
      setFormError(
        requestError.response?.data?.detail ||
          requestError.response?.data?.Error ||
          "Could not save the student. Check the details and try again.",
      );
    }
  };

  return (
    <Dialog open={open} onClose={close} fullWidth maxWidth="xs">
      <form onSubmit={handleSubmit}>
        <DialogTitle>{isEditing ? "Edit Student" : "Add Student"}</DialogTitle>
        <DialogContent sx={{ display: "grid", gap: 2, pt: "12px !important" }}>
          <TextField
            autoFocus
            required
            type="number"
            label="Roll No"
            value={rollNo}
            onChange={(event) => setRollNo(event.target.value)}
            inputProps={{ min: 0, step: 1 }}
          />
          <TextField
            required
            label="First Name"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
          />
          <TextField
            required
            label="Surname"
            value={surname}
            onChange={(event) => setSurname(event.target.value)}
          />
          <FormControl fullWidth>
            <InputLabel id="student-subject-english">Subject 1</InputLabel>
            <Select labelId="student-subject-english" label="Subject 1" value="English" disabled>
              <MenuItem value="English">English</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth>
            <InputLabel id="student-subject-ss">Subject 2</InputLabel>
            <Select labelId="student-subject-ss" label="Subject 2" value="SS" disabled>
              <MenuItem value="SS">SS</MenuItem>
            </Select>
          </FormControl>
          {subjectChoices.map((choice, index) => {
            const selectedElsewhere = new Set([
              "English",
              "SS",
              ...subjectChoices.filter((_, choiceIndex) => choiceIndex !== index),
            ]);
            const label = index === 3 ? "Subject 6 (Elective)" : `Subject ${index + 3}`;
            return (
              <FormControl fullWidth key={label}>
                <InputLabel id={`student-subject-${index}`}>{label}</InputLabel>
                <Select
                  labelId={`student-subject-${index}`}
                  label={label}
                  value={choice}
                  onChange={(event) => {
                    const nextChoices = [...subjectChoices];
                    nextChoices[index] = event.target.value;
                    setSubjectChoices(nextChoices);
                  }}
                >
                  {index === 3 && <MenuItem value="">None</MenuItem>}
                  {selectableSubjects
                    .filter((option) => !selectedElsewhere.has(option) || option === choice)
                    .map((option) => (
                      <MenuItem key={option} value={option}>
                        {option === "Sci" ? "Science" : option}
                      </MenuItem>
                    ))}
                </Select>
              </FormControl>
            );
          })}
          {formError && <div role="alert" style={{ color: "#d32f2f" }}>{formError}</div>}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={close} disabled={isLoading}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={isLoading}>
            {isLoading ? "Saving…" : isEditing ? "Save Changes" : "Add Student"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

export default function AddStudent({ className, onAdded }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button
        startIcon={<PersonAdd />}
        variant="contained"
        sx={{ my: 2 }}
        onClick={() => setOpen(true)}
      >
        Add Student
      </Button>
      <StudentFormDialog
        open={open}
        onClose={() => setOpen(false)}
        className={className}
        onSaved={onAdded}
      />
    </>
  );
}
