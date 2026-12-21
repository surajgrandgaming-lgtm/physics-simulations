import SubjectPage from "./[subject]/page";

// comment

export default function HomePage() {
  return <SubjectPage params={Promise.resolve({ subject: "physics" })} />;
}
