import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { SCHOOL } from "@/lib/constants/branding";

export interface QuestionTypeRow {
  id: string;
  type: string;
  count: number;
  marks: number;
}

export type DifficultyPreference = "easy" | "medium" | "hard" | "mixed";

export interface AssignmentFormState {
  step: number;
  assignmentName: string;
  topic: string;
  title: string;
  dueDate: string;
  duration: string;
  description: string;
  subject: string;
  className: string;
  grade: string;
  schoolName: string;
  totalMarks: number;
  difficulty: DifficultyPreference;
  questionTypes: QuestionTypeRow[];
  additionalInfo: string;
  inputText: string;
  fileUrl: string;
  errors: Record<string, string>;
}

const defaultQuestionTypes: QuestionTypeRow[] = [
  { id: "1", type: "mcq", count: 5, marks: 2 },
  { id: "2", type: "short", count: 3, marks: 2 },
  { id: "3", type: "long", count: 2, marks: 5 },
];

const initialState: AssignmentFormState = {
  step: 1,
  assignmentName: "",
  topic: "",
  title: "",
  dueDate: "",
  duration: "45 minutes",
  description: "",
  subject: "",
  className: "9th",
  grade: "9",
  schoolName: SCHOOL.name,
  totalMarks: 20,
  difficulty: "mixed",
  questionTypes: defaultQuestionTypes,
  additionalInfo: "",
  inputText: "",
  fileUrl: "",
  errors: {},
};

const assignmentFormSlice = createSlice({
  name: "assignmentForm",
  initialState,
  reducers: {
    setStep(state, action: PayloadAction<number>) {
      state.step = action.payload;
    },
    updateField(
      state,
      action: PayloadAction<{
        field: keyof AssignmentFormState;
        value: AssignmentFormState[keyof AssignmentFormState];
      }>
    ) {
      const { field, value } = action.payload;
      (state as Record<string, unknown>)[field as string] = value;
      if (state.errors[field as string]) {
        delete state.errors[field as string];
      }
    },
    setQuestionTypes(state, action: PayloadAction<QuestionTypeRow[]>) {
      state.questionTypes = action.payload;
    },
    addQuestionType(state) {
      state.questionTypes.push({
        id: crypto.randomUUID(),
        type: "mcq",
        count: 1,
        marks: 2,
      });
    },
    removeQuestionType(state, action: PayloadAction<string>) {
      if (state.questionTypes.length > 1) {
        state.questionTypes = state.questionTypes.filter(
          (q) => q.id !== action.payload
        );
      }
    },
    setErrors(state, action: PayloadAction<Record<string, string>>) {
      state.errors = action.payload;
    },
    clearErrors(state) {
      state.errors = {};
    },
    resetForm() {
      return initialState;
    },
  },
});

export const {
  setStep,
  updateField,
  setQuestionTypes,
  addQuestionType,
  removeQuestionType,
  setErrors,
  clearErrors,
  resetForm,
} = assignmentFormSlice.actions;

export default assignmentFormSlice.reducer;
