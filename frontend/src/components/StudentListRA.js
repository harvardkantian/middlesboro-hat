import { isStudentInClass } from "../libs/classes";
import {
  Button,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { useRequest } from "../hooks/useRequest";
import { Newspaper } from "@mui/icons-material";
import { useNavigate } from "react-router";

const GenerateReportButton = ({ classe, subject }) => {
  const navigate = useNavigate();
  const query = new URLSearchParams({
    format: "ra",
    subject,
    class: classe,
    exam: "RA",
  });

  return (
    <Button
      startIcon={<Newspaper />}
      sx={{ marginTop: 2 }}
      variant="contained"
      color="error"
      onClick={() => navigate(`/mk-ta?${query.toString()}`)}
    >
      Generate Report
    </Button>
  );
};

export const getCoScholasticGrade = (average) => {
  const score = Number(average);
  if (!Number.isFinite(score) || score < 0 || score > 5) return "—";
  if (score > 4) return "A";
  if (score > 3) return "B";
  if (score > 2) return "C";
  if (score > 1) return "D";
  return "E";
};

const EXAMS = [
  { code: "MT", label: "MidTerms" },
  { code: "PB1", label: "Pre-Board 1" },
  { code: "PB2", label: "Pre-Board 2" },
];

const SUBJECT_MAX_MARKS = {
  HS: 70,
  IT: 50,
  HC: 50,
  AI: 50,
  Painting: 30,
};

// Special score codes used across the app.
const ABSENT = 500;
const NOT_APPLICABLE = -1000;

const BANDS = [
  { label: "Below 33%", min: -Infinity, max: 33 },
  { label: "33% to 44%", min: 33, max: 45 },
  { label: "45% to 59%", min: 45, max: 60 },
  { label: "60% to 74%", min: 60, max: 75 },
  { label: "75% to 89%", min: 75, max: 90 },
  { label: "90% and above", min: 90, max: Infinity },
];

const maxMarksFor = (examCode, subject) =>
  examCode.startsWith("PT") ? 20 : SUBJECT_MAX_MARKS[subject] || 80;

const analyseExam = (students, examCode, subject) => {
  const max = maxMarksFor(examCode, subject);
  const marks = students
    .map((student) =>
      student.marks?.find(
        (mark) =>
          mark.exam?.abbreviation === examCode && mark.subject?.sub === subject,
      ),
    )
    .filter(Boolean)
    .map((mark) => Number(mark.score))
    .filter((score) => score !== NOT_APPLICABLE);

  const percentages = marks
    .filter(
      (score) =>
        score !== ABSENT &&
        Number.isFinite(score) &&
        score >= 0 &&
        score <= max,
    )
    .map((score) => (score * 100) / max);
  const passed = percentages.filter((percentage) => percentage >= 33).length;

  return {
    onRoll: marks.length,
    appeared: percentages.length,
    passed,
    failed: percentages.length - passed,
    passPercent: percentages.length
      ? `${((passed * 100) / percentages.length).toFixed(1)}%`
      : "—",
    bands: BANDS.map(
      ({ min, max: upper }) =>
        percentages.filter(
          (percentage) => percentage >= min && percentage < upper,
        ).length,
    ),
  };
};


export const StudentListRA = ({
  students,
  class: classe,
  subject,
  showReportButton = true,
  tableSx,
}) => {
  const rows = useMemo(() => {
    if (!subject || subject === "ALL") return [];
    const classStudents = students.filter((student) =>
      isStudentInClass(student, classe),
    );
    return EXAMS.map((examInfo) => ({
      ...examInfo,
      ...analyseExam(classStudents, examInfo.code, subject),
    })).filter((row) => row.onRoll > 0);
  }, [students, classe, subject]);

  return (
    <>
      <TableContainer
        component={Paper}
        sx={{ "@media print": { overflow: "visible", boxShadow: "none" } }}
      >
        <Table sx={{ minWidth: 650, ...tableSx }} aria-label="result analysis">
          <TableHead>
            <TableRow>
              <TableCell align="left">Exam</TableCell>
              <TableCell align="center">No of Students on Roll</TableCell>
              <TableCell align="center">No Appeared</TableCell>
              <TableCell align="center">No Passed</TableCell>
              <TableCell align="center">No Failed</TableCell>
              <TableCell align="center">Pass%</TableCell>
              {BANDS.map(({ label }) => (
                <TableCell key={label} align="center">
                  {label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length ? (
              rows.map((row) => (
                <TableRow key={row.code}>
                  <TableCell align="left">{row.label}</TableCell>
                  <TableCell align="center">{row.onRoll}</TableCell>
                  <TableCell align="center">{row.appeared}</TableCell>
                  <TableCell align="center">{row.passed}</TableCell>
                  <TableCell align="center">{row.appeared - row.passed}</TableCell>
                  <TableCell align="center">{row.passPercent}</TableCell>
                  {row.bands.map((count, index) => (
                    <TableCell key={BANDS[index].label} align="center">
                      {count}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={6 + BANDS.length} align="center">
                  <Typography variant="body2" color="text.secondary">
                    {!subject || subject === "ALL"
                      ? "Select a single subject to see its result analysis."
                      : `No marks entered for ${subject} yet.`}
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      {showReportButton && subject && subject !== "ALL" && (
        <GenerateReportButton classe={classe} subject={subject} />
      )}
    </>
  );
};

const StudentListRAContainer = ({ refreshKey = 0 }) => {
  const [students, setStudents] = useState([]);
  const { request } = useRequest();
  const exam = useSelector((state) => state.exam.exam);
  const classe = useSelector((state) => state.class);
  const subject = useSelector((state) => state.subject?.subject?.subject?.sub);

  useEffect(() => {
    let active = true;
    request("get", "/api/student")
      .then((response) => {
        if (active) setStudents(response?.data || []);
      })
      .catch((error) => console.error(error));
    return () => {
      active = false;
    };
  }, [refreshKey]);

  return <StudentListRA {...{ students, exam, class: classe, subject }} />;
};

export default StudentListRAContainer;
