export default function Checkbox({ className = '', ...props }) {
    return (
        <input
            {...props}
            type="checkbox"
            className={
                'rounded border-slate-300 text-[#2563EB] shadow-sm focus:ring-2 focus:ring-blue-500/25 ' +
                className
            }
        />
    );
}
