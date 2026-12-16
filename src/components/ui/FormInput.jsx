// Reusable field: label + input/textarea/select + error text.
// <FormInput as="textarea" label="Comment" error={errors.comment} ... />
export default function FormInput({ label, id, error, as: Tag = 'input', children, ...props }) {
  return (
    <div className="form-group">
      <label className="form-label" htmlFor={id}>{label}</label>
      <Tag id={id} className={`form-input ${error ? 'input-error' : ''}`} {...props}>
        {children}
      </Tag>
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
