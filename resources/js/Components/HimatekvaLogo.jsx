export default function HimatekvaLogo({ className = 'h-9 w-9' }) {
    return (
        <img
            src="/images/logo-himatekva.png"
            alt="Logo HIMATEKVA"
            className={`${className} rounded-full object-contain`}
        />
    );
}
