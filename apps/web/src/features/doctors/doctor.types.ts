export type Doctor = {
  id: string;
  specialty: string;
  timezone: string;
  user: {
    firstName: string;
    lastName: string;
  };
};
