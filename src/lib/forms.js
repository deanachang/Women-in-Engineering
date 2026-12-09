export function findForm(data, id) {
  return data?.forms?.find((f) => f.id === id)
}

export function spotsLabel(form) {
  if (!form || form.spotsLeft === null || form.spotsLeft === undefined) return null
  if (form.full || form.spotsLeft <= 0) return 'Full, waitlist open'
  return `${form.spotsLeft} ${form.spotsLeft === 1 ? 'spot' : 'spots'} left`
}
