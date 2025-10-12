export interface RegistrationSummaryHeader {
  id: string
  regNo: string
  name: string
  email: string
  mobile: string
  city: string
}

export const registrationData: RegistrationSummaryHeader[] = [
    {
    id: "1a2b3c19",
    regNo: "RAC032",
    name: "Prof. Kunal Sethi",
    email: "kunal.sethi@example.com",
    mobile: "9823344556",
    city: "New Delhi"
  },
  {
    id: "1a2b3c20",
    regNo: "RAC033",
    name: "Dr. Simran Kaur",
    email: "simran.kaur@example.com",
    mobile: "9823344556",
    city: "Mumbai"
  },
  {
    id: "1a2b3c21",
    regNo: "RAC034",
    name: "Mr. Rohit Ranjan",
    email: "rohit.ranjan@example.com",
    mobile: "9823344556",
    city: "Bangalore"
  },
]
