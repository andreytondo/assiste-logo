import type { Member } from '../data/types'

export default function Avatar({ member, size = 28 }: { member: Member; size?: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-bg"
      style={{ width: size, height: size, background: member.color, fontSize: size * 0.45 }}
      title={member.name}
    >
      {member.name[0]}
    </span>
  )
}
