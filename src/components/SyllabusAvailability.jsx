export default function SyllabusAvailability({ syllabus }) {
  return syllabus ? (
    <span className="subject-catalog__syllabus subject-catalog__syllabus--available">Syllabus available</span>
  ) : (
    <span className="subject-catalog__syllabus">No syllabus uploaded</span>
  )
}
