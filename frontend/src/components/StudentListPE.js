import { isCombinedClass, isStudentInClass } from "../libs/classes";
import {
  Alert,
  Button,
  ButtonGroup,
  Checkbox,
  Collapse,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
} from "@mui/material";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRequest } from "../hooks/useRequest";
import NumberField from "./NumberField";
import { Edit, Newspaper } from "@mui/icons-material";
import { setMarksheetData } from "../context/slices/marksheetSlice";
import { setFormatValue } from "../context/slices/formatSlice";
import SubjectSelectModal from "./SubjectSelectModal";
import {
  StudentSelectAllCheckbox,
  StudentSelectionCheckbox,
  StudentSelectionProvider,
  sortStudentsByRollNo,
} from "./StudentSelection";

const sportsEvaluationSubjects = [
  "PE", "Yoga", "NSS", "MA", "Art", "Music", "ATL", "WE", "Comp",
];
const getMarksExam = (exam, subject) =>
  exam === "MT" && sportsEvaluationSubjects.includes(subject) ? "SP" : exam;
import { useNavigate } from "react-router";

// export const StudentListConsolidated_ = ({
//   students,
//   exam,
//   profile,
//   class: classe,
// }) => {
//   const scholasticSubjects = [
//     "Math",
//     "English",
//     "Hindi",
//     "Sci",
//     "French",
//     "SS",
//     "HS",
//     "Painting",
//     "HC",
//     "AI",
//     "IT",
//   ];

//   return (
//     <>
//       <TableContainer component={Paper}>
//         <Table sx={{ minWidth: 650 }} aria-label="simple table">
//           <TableHead>
//             <TableRow>
//               <TableCell align="center">R No</TableCell>
//               <TableCell align="left">Surname</TableCell>
//               <TableCell align="left">First Name</TableCell>
//               <>
//                 <TableCell align="left">Math</TableCell>
//                 <TableCell align="left">English</TableCell>
//                 <TableCell align="left">Hindi</TableCell>
//                 <TableCell align="left">Sci</TableCell>
//                 <TableCell align="left">French</TableCell>
//                 <TableCell align="left">SS</TableCell>
//                 <TableCell align="left">HS</TableCell>
//                 <TableCell align="left">Painting</TableCell>
//                 <TableCell align="left">HC</TableCell>
//                 <TableCell align="left">AI</TableCell>
//                 <TableCell align="left">IT</TableCell>
//               </>
//             </TableRow>
//           </TableHead>
//           <TableBody>
//             {console.log(
//               profile.role,
//               exam,
//               classe,
//               students.filter(
//                 (student) => isStudentInClass(student, classe),
//               ),
//             )}

//             {students.map((student) => (
//               <TableRow
//                 sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
//               >
//                 <TableCell align="center">{student.roll_no}</TableCell>
//                 <TableCell align="left">{student.first_name}</TableCell>
//                 <TableCell align="left">{student.surname}</TableCell>
//                 {console.log(student.marks, "stevavane")}
//                 {scholasticSubjects.map((sub) => {
//                   console.log(
//                     student.marks.filter(
//                       (mark) =>
//                         mark.exam.abbreviation == exam &&
//                         mark.subject.sub == sub,
//                     ),
//                     "oasises",
//                   );
//                   const score = student.marks.filter(
//                     (mark) =>
//                       mark.exam.abbreviation == exam && mark.subject.sub == sub,
//                   )[0].score;
//                   return (
//                     <TableCell>
//                       {score == 1000
//                         ? "✅"
//                         : score == -1000
//                           ? "N/A"
//                           : score == 500
//                             ? "ab"
//                             : score}
//                     </TableCell>
//                   );
//                 })}
//               </TableRow>
//             ))}
//           </TableBody>
//         </Table>
//       </TableContainer>
//       <Button
//         startIcon={<Newspaper />}
//         sx={{ marginTop: 2 }}
//         variant="contained"
//         color="error"
//       >
//         Generate Report
//       </Button>
//     </>
//   );
// };

export const StudentListPEViewing = ({
  students,
  setStudents,
  exam,
  profile,
  class: classe,
}) => {
  const profSubject = useSelector((state) => state.subject.subject);
  const subjectCode = profSubject?.subject?.sub;
  const marksExam = getMarksExam(exam, subjectCode);
  const getStudentMark = (student) =>
    student.marks?.find(
      (mark) =>
        mark.exam?.abbreviation === marksExam && mark.subject?.sub === subjectCode,
    );
  const navigate = useNavigate();
  const [openSubjectModal, setOpenSubjectModal] = useState(false);
  // console.log(
  //   JSON.parse(profSubjectStr),
  //   JSON.parse(
  //     '{"id":51,"subject":{"id":2,"sub":"English"},"classes":[{"id":1,"grade":10,"division":"A"}]}',
  //   ),
  //   9997,
  // );
  const handleOpenSubjectModal = () => {
    const format =
      profSubject.subject.sub == "All" ? "consolidated" : "individual";
    const subject = profSubject.subject.sub;
    const classeData = classe;
    navigate(
      `/mk-ta?format=${format}&subject=${subject}&class=${classeData}&exam=${marksExam}`,
    );
  };

  const handleCloseSubjectModal = () => {
    setOpenSubjectModal(false);
  };
  const visibleStudents = sortStudentsByRollNo(students.filter((student) => isStudentInClass(student, classe)));
  return (
    <>
      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 650 }} aria-label="simple table">
          <TableHead>
            <TableRow>
              <TableCell padding="checkbox">
                <StudentSelectAllCheckbox students={visibleStudents} />
              </TableCell>
              {isCombinedClass(classe) && <TableCell align="center">Class</TableCell>}
              <TableCell align="center">R No</TableCell>
              <TableCell align="left">Surname</TableCell>
              <TableCell align="left">First Name</TableCell>
              {profile.role == "Administrator" || (
                <TableCell align="left">Marks/5</TableCell>
              )}
            </TableRow>
          </TableHead>
          <TableBody>
            {visibleStudents.map((student) => {
                const score = getStudentMark(student)?.score;
                return (
              <TableRow
                key={student.id ?? student.roll_no}
                sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
              >
                <TableCell padding="checkbox">
                  <StudentSelectionCheckbox studentId={student.id} />
                </TableCell>
                {isCombinedClass(classe) && (
                  <TableCell align="center">{student.class_div?.grade}{student.class_div?.division}</TableCell>
                )}
                <TableCell align="center">{student.roll_no}</TableCell>
                <TableCell align="left">{student.first_name}</TableCell>
                <TableCell align="left">{student.surname}</TableCell>
                {profile.role == "Administrator" || (
                  <TableCell
                    align="left"
                    sx={{
                      fontFamily: "Geist Mono, monospace !important",
                    }}
                  >
                    {score === undefined || score === null
                      ? "—"
                      : Number(score) === 1000
                        ? "✅"
                        : Number(score) === -1000
                          ? "N/A"
                          : Number(score) === 500
                            ? "ab"
                            : score}
                  </TableCell>
                )}
              </TableRow>
                );
              })}
          </TableBody>
        </Table>
      </TableContainer>
      <Button
        startIcon={<Newspaper />}
        sx={{ marginTop: 2 }}
        variant="contained"
        color="error"
        onClick={handleOpenSubjectModal}
      >
        Generate Report
      </Button>
    </>
  );
};

export const StudentListPEEditing = ({
  students,
  setStudents,
  setEditing,
  exam,
  profile,
  editing,
  class: classe,
  handleSubmit,
}) => {
  const { request } = useRequest();
  const profSubject = useSelector((state) => state.subject.subject);
  const marksExam = getMarksExam(exam, profSubject?.subject?.sub);
  const maxMarks = 5;

  const navigate = useNavigate();
  const [openSubjectModal, setOpenSubjectModal] = useState(false);

  const [editedMarks, setEditedMarks] = useState({});
  const dispatch = useDispatch();

  useEffect(() => {
    const data = {};

    students.forEach((student) => {
      const mark = student.marks?.find(
        (m) =>
          m.exam?.abbreviation === marksExam &&
          m.subject?.sub === profSubject.subject.sub,
      );

      if (mark) {
        data[student.id] = {
          markId: mark.id,
          exam: marksExam,
          subject: profSubject.subject.sub,
          score: mark.score,
          originalScore: mark.score,
        };
      }
    });

    setEditedMarks((previous) => {
      Object.keys(data).forEach((studentId) => {
        const draft = previous[studentId];
        if (
          draft &&
          draft.markId === data[studentId].markId &&
          draft.exam === marksExam &&
          draft.subject === profSubject.subject.sub &&
          draft.score !== draft.originalScore
        ) {
          data[studentId] = draft;
        }
      });
      return data;
    });
  }, [students, marksExam, profSubject.subject.sub]);

  const filteredStudents = sortStudentsByRollNo(students.filter((student) => isStudentInClass(student, classe)));

  const handleAbsentChange = (studentId, checked) => {
    setEditedMarks((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        score: checked
          ? 500
          : prev[studentId].originalScore === 500
            ? 0
            : prev[studentId].originalScore,
      },
    }));
  };

  const handleMarkChange = (studentId, value) => {
    setEditedMarks((prev) => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        score: value,
      },
    }));
  };
  const [alertOpen, setAlertOpen] = useState("");

  const saveChanges = async () => {
    if (
      Object.values(editedMarks).some(
        (mark) => !Number.isFinite(Number(mark.score)),
      )
    ) {
      setAlertOpen("Enter a valid number for each score.");
      return;
    }

    const changed = Object.entries(editedMarks)
      .filter(([_, m]) => Number(m.score) !== Number(m.originalScore))
      .map(([studentId, m]) => ({
        studentId: Number(studentId),
        id: m.markId,
        score: Number(m.score),
      }));

    console.log(editedMarks);

    const errorChanged = Object.entries(editedMarks).filter(
      ([id, a]) =>
        Number(a.score) > maxMarks &&
        ![500, -500, 1000, -1000].includes(Number(a.score)),
    );

    console.log(changed, errorChanged, errorChanged.length);
    if (errorChanged.length) {
      console.log("Oi");
      setAlertOpen(
        "Some marks are above " + maxMarks + ". Check the ones marked in red.",
      );
      return;
    }
    if (!changed.length) {
      console.log("In the Juengle");
      setEditing(false);
      return;
    }

    setAlertOpen("");

    dispatch(
      setMarksheetData({
        students,
        subjects:
          profile?.subjects?.map((sub) =>
            sub && sub.subject ? sub.subject.sub : null,
          ) ?? [].filter((a) => a),
      }),
    );

    await request("post", "/api/mark/update", {
      marks: changed,
      exam: marksExam,
      subject: profSubject.subject,
    });
    const newStudentsReq = await request("get", "/api/student");
    const newStudents = newStudentsReq.data;
    console.log(newStudentsReq, newStudents, "daatta");
    setStudents(newStudents);
    setEditing(false);

    if (handleSubmit) handleSubmit();
  };

  return (
    <>
      <Collapse in={alertOpen} sx={{ position: "fixed", top: 0 }}>
        <Alert severity="error" variant="filled">
          There is an error: {alertOpen}
        </Alert>
      </Collapse>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              {isCombinedClass(classe) && <TableCell align="center">Class</TableCell>}
              <TableCell align="center">R No</TableCell>
              <TableCell>Surname</TableCell>
              <TableCell>First Name</TableCell>
              <TableCell>Absent</TableCell>
              <TableCell>Marks/{maxMarks}</TableCell>
            </TableRow>
          </TableHead>

          <TableBody>
            {filteredStudents.map((student) => {
              const current = editedMarks[student.id];

              return (
                <TableRow key={student.id}>
                  {isCombinedClass(classe) && (
                    <TableCell align="center">{student.class_div?.grade}{student.class_div?.division}</TableCell>
                  )}
                  <TableCell align="center">{student.roll_no}</TableCell>

                  <TableCell>{student.first_name}</TableCell>

                  <TableCell>{student.surname}</TableCell>

                  <TableCell>
                    <Checkbox
                      checked={current?.score === 500}
                      disabled={!current}
                      onChange={(e) =>
                        handleAbsentChange(student.id, e.target.checked)
                      }
                    />
                  </TableCell>

                  <TableCell>
                    <TextField
                      size="small"
                      type="text"
                      slotProps={{ htmlInput: { inputMode: "decimal" } }}
                      max={20}
                      placeholder={
                        !current
                          ? "No mark record"
                          : current.score == "1000"
                          ? "Enter"
                          : current.score == "500"
                            ? "Absent"
                            : ""
                      }
                      value={
                        current?.score === 500
                          ? "Absent"
                          : current?.score === 1000
                            ? ""
                            : current?.score === -1000
                              ? ""
                              : current?.score ?? ""
                      }
                      error={
                        current?.score &&
                        ((current.score > maxMarks &&
                          !["500", "1000"].includes(current.score)) ||
                          isNaN(Number(current.score)))
                      }
                      sx={
                        current?.score > maxMarks &&
                        !["500", "1000"].includes(current.score)
                          ? { color: "red" }
                          : {}
                      }
                      disabled={!current || (editing && current.score === 500)}
                      onChange={(e) =>
                        handleMarkChange(student.id, e.target.value)
                      }
                    />
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </TableContainer>

      <Button variant="contained" sx={{ mt: 2 }} onClick={saveChanges}>
        Save Changes
      </Button>
    </>
  );
};

const StudentListPE = ({ refreshKey = 0 }) => {
  const [students, setStudents] = useState([]);
  const { request, isLoading, error } = useRequest();
  const exam = useSelector((state) => state.exam.exam);
  const profile = useSelector((state) => state.profile);
  const classe = useSelector((state) => state.class);
  useEffect(() => {
    (async () => {
      const studentData = (await request("get", "/api/student")).data;
      // let filteredStudentData = [];
      // if (profile?.subjects[0]?.subjects?.sub != "Hi") {
      //   console.log(exam, profile,
      //     studentData.map(
      //       (student) =>
      //         student.marks.filter(
      //           (mark) =>
      //             mark.exam.abbreviation == exam
      //         )
      //     ),
      //   );
      // filteredStudentData = studentData.filter(
      //   (student) =>
      //     student.marks.filter(
      //       (mark) =>
      //         mark.exam.abbreviation == exam &&
      //         mark.subject.sub == profSubject.subject.sub,
      //     )[0].score != -1000,
      // );
      // }
      setStudents(studentData);
    })();
  }, [exam, profile, refreshKey]);

  const [editing, setEditing] = useState(false);
  useEffect(() => {
    console.log("lion ceccah", editing);
  }, [editing]);

  return (
    <div>
      <Button
        startIcon={<Edit />}
        variant="contained"
        color="secondary"
        onClick={() => setEditing((oe) => !oe)}
      >
        Edit
      </Button>
      <StudentSelectionProvider students={students} setStudents={setStudents}>
        {editing ? (
          <StudentListPEEditing
            {...{
              students,
              exam,
              profile,
              class: classe,
              editing,
              setStudents,
              setEditing,
            }}
          />
        ) : (
          <StudentListPEViewing
            {...{ students, setStudents, exam, profile, class: classe }}
          />
        )}
      </StudentSelectionProvider>
    </div>
  );
  // if (profile?.role && profile.role == "Administrator")
  //   return (
  //     <StudentListViewing {...{ students, exam, profile, class: classe }} />
  //   );
  // else
  //   return (
  //     <StudentListEditing {...{ students, exam, profile, class: classe }} />
  //   );
};

export const StudentListConsolidated = () => {
  const [students, setStudents] = useState([]);
  const { request, isLoading, error } = useRequest();
  const exam = useSelector((state) => state.exam.exam);
  const profile = useSelector((state) => state.profile);
  const classe = useSelector((state) => state.class);
  useEffect(() => {
    (async () => {
      const studentData = (await request("get", "/api/student")).data;
      let filteredStudentData = [];
      // if (profile?.subjects[0]?.subjects?.sub != "Hi") {
      //   console.log(exam, profile,
      //     studentData.map(
      //       (student) =>
      //         student.marks.filter(
      //           (mark) =>
      //             mark.exam.abbreviation == exam
      //         )
      //     ),
      //   );
      // filteredStudentData = studentData.filter(
      //   (student) =>
      //     student.marks.filter(
      //       (mark) =>
      //         mark.exam.abbreviation == exam &&
      //         mark.subject.sub == profSubject.subject.sub,
      //     )[0].score != -1000,
      // );
      // }
      setStudents(studentData);
    })();
  }, [exam, profile]);

  const [editing, setEditing] = useState(false);
  useEffect(() => {
    console.log("lion ceccah", editing);
  }, [editing]);

  return (
    <div>
      <StudentListConsolidated_
        {...{ students, exam, profile, class: classe }}
      />
    </div>
  );
  // if (profile?.role && profile.role == "Administrator")
  //   return (
  //     <StudentListViewing {...{ students, exam, profile, class: classe }} />
  //   );
  // else
  //   return (
  //     <StudentListEditing {...{ students, exam, profile, class: classe }} />
  //   );
};
export default StudentListPE;
