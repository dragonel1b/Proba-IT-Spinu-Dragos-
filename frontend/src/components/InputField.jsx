import './InputField.css';

export default function InputField({
  placeholder,
  icon,
  type = 'text',
  value,
  onChange,
}) {
  return (
    <div className="input-field-wrapper">
      {icon && <img src={icon} alt="" className="input-field-icon" />}
      <input
        type={type}
        className="input-field"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
