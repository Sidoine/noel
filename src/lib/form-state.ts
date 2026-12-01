export type FormState = {
  error: string | null;
  ok: boolean;
  stamp: number;
};

export const initialFormState: FormState = {
  error: null,
  ok: false,
  stamp: 0,
};
