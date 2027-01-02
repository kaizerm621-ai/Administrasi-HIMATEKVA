export default function HimatekvaLogo({ className = 'h-9 w-9' }) {
    return (
        <img
            src="/images/logo-himatekva-sm.png"
            alt="Logo HIMATEKVA"
            width={40}
            height={40}
            decoding="async"
            className={`${className} object-contain`}
        />
    );
}
