'use client'

import { useState, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { supabase } from '@/lib/supabase'

type EventData = {
    id: string
    type: string
    title: string
    host_names: string
    event_date: string
    location_name: string | null
    location_address: string | null
    location_map_url: string | null
    cover_image_url: string | null
    description: string | null
    bride_name: string | null
    bride_father: string | null
    bride_mother: string | null
    groom_name: string | null
    groom_father: string | null
    groom_mother: string | null
    quote_text: string | null
    bank_name: string | null
    bank_account_name: string | null
    bank_account_number: string | null
}

type LoveStoryItem = {
    id: string
    date_label: string
    description: string
}

function useCountdown(targetDate: string) {
    const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 })
    useEffect(() => {
        const target = new Date(targetDate).getTime()
        function tick() {
            const diff = Math.max(0, target - Date.now())
            setTimeLeft({
                days: Math.floor(diff / (1000 * 60 * 60 * 24)),
                hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
                minutes: Math.floor((diff / (1000 * 60)) % 60),
                seconds: Math.floor((diff / 1000) % 60),
            })
        }
        tick()
        const interval = setInterval(tick, 1000)
        return () => clearInterval(interval)
    }, [targetDate])
    return timeLeft
}

function FadeIn({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 28, filter: 'blur(4px)' }}
            whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            viewport={{ once: true, margin: '-80px' }}
            transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
        >
            {children}
        </motion.div>
    )
}

function AnimatedTitle({ text, className }: { text: string; className: string }) {
    const letters = text.split('')
    return (
        <h1 className={className} aria-label={text}>
            {letters.map((char, i) => (
                <motion.span
                    key={i}
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + i * 0.045, duration: 0.5, ease: 'easeOut' }}
                    style={{ display: 'inline-block' }}
                >
                    {char === ' ' ? '\u00A0' : char}
                </motion.span>
            ))}
        </h1>
    )
}

function FallingPetals() {
    const petals = useMemo(
        () =>
            Array.from({ length: 14 }).map((_, i) => ({
                id: i,
                left: Math.random() * 100,
                delay: Math.random() * 8,
                duration: 9 + Math.random() * 6,
                size: 14 + Math.random() * 10,
                drift: (Math.random() - 0.5) * 80,
                symbol: ['🌸', '🌿', '✿'][i % 3],
            })),
        []
    )

    return (
        <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
            {petals.map((p) => (
                <motion.span
                    key={p.id}
                    initial={{ y: '-10vh', x: 0, opacity: 0, rotate: 0 }}
                    animate={{
                        y: '110vh',
                        x: p.drift,
                        opacity: [0, 1, 1, 0],
                        rotate: 360,
                    }}
                    transition={{
                        duration: p.duration,
                        delay: p.delay,
                        repeat: Infinity,
                        ease: 'linear',
                    }}
                    style={{
                        position: 'absolute',
                        left: `${p.left}%`,
                        fontSize: `${p.size}px`,
                    }}
                >
                    {p.symbol}
                </motion.span>
            ))}
        </div>
    )
}

function Envelope({ onOpen }: { onOpen: () => void }) {
    const [opening, setOpening] = useState(false)

    function handleClick() {
        setOpening(true)
        setTimeout(onOpen, 900)
    }

    return (
        <motion.button
            onClick={handleClick}
            whileTap={{ scale: 0.96 }}
            className="relative mx-auto block"
            style={{ width: 220, height: 150 }}
            aria-label="Davetiyeyi Ac"
        >
            <div className="absolute inset-0 rounded-md bg-white shadow-lg" style={{ top: 20 }} />
            <svg width="220" height="150" viewBox="0 0 220 150" className="absolute inset-0">
                <polygon points="0,20 110,90 220,20 220,150 0,150" fill="#ffffff" />
                <polygon points="0,20 110,90 220,20" fill="#f5f4f2" stroke="#e7e5e4" strokeWidth="1" />
            </svg>
            <motion.svg
                width="220"
                height="90"
                viewBox="0 0 220 90"
                className="absolute left-0 top-0 origin-top"
                animate={opening ? { rotateX: 180 } : { rotateX: 0 }}
                transition={{ duration: 0.7, ease: 'easeInOut' }}
                style={{ transformStyle: 'preserve-3d', zIndex: opening ? 0 : 10 }}
            >
                <polygon points="0,0 220,0 110,75" fill="#faf8f6" stroke="#e7e5e4" strokeWidth="1" />
            </motion.svg>
            <motion.div
                initial={{ y: 10, opacity: 0 }}
                animate={opening ? { y: -40, opacity: 1 } : { y: 10, opacity: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="absolute left-1/2 top-6 -translate-x-1/2 rounded-sm bg-white shadow-md"
                style={{ width: 150, height: 90, zIndex: 5 }}
            />
        </motion.button>
    )
}

export default function InvitationView({
    event,
    loveStory,
}: {
    event: EventData
    loveStory: LoveStoryItem[]
}) {
    const [opened, setOpened] = useState(false)
    const countdown = useCountdown(event.event_date)

    const [guestName, setGuestName] = useState('')
    const [attending, setAttending] = useState<boolean | null>(null)
    const [message, setMessage] = useState('')
    const [sending, setSending] = useState(false)
    const [sent, setSent] = useState(false)
    const [copied, setCopied] = useState(false)

    const eventDate = new Date(event.event_date)
    const formattedDate = eventDate.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
    const formattedTime = eventDate.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
    const dayName = eventDate.toLocaleDateString('tr-TR', { weekday: 'long' })
    const label = event.type === 'wedding' ? 'Dugun Davetiyesi' : event.type === 'birthday' ? 'Dogum Gunu Davetiyesi' : 'Davetiye'

    async function handleGuestbookSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!guestName.trim() || attending === null) return
        setSending(true)
        await supabase.from('guestbook_entries').insert({
            event_id: event.id,
            guest_name: guestName.trim(),
            attending,
            message: message.trim() || null,
        })
        setSending(false)
        setSent(true)
    }

    function copyIban() {
        if (event.bank_account_number) {
            navigator.clipboard.writeText(event.bank_account_number)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        }
    }

    return (
        <main className="min-h-screen bg-stone-100 overflow-x-hidden relative">
            {opened && <FallingPetals />}

            <AnimatePresence mode="wait">
                {!opened ? (
                    <motion.div
                        key="cover"
                        exit={{ opacity: 0, scale: 1.08, filter: 'blur(6px)' }}
                        transition={{ duration: 0.7, ease: 'easeInOut' }}
                        className="relative flex min-h-screen flex-col items-center justify-center px-6"
                        style={{
                            backgroundImage: event.cover_image_url ? `url(${event.cover_image_url})` : undefined,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                        }}
                    >
                        {event.cover_image_url && <div className="absolute inset-0 bg-black/40" />}
                        <FallingPetals />

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                            className="relative z-10 text-center"
                        >
                            <p className={`text-xs tracking-[0.4em] uppercase mb-6 ${event.cover_image_url ? 'text-white/80' : 'text-stone-400'}`}>
                                {label}
                            </p>
                            <AnimatedTitle
                                text={event.host_names}
                                className={`font-serif text-4xl mb-10 ${event.cover_image_url ? 'text-white' : 'text-stone-800'}`}
                            />
                            <Envelope onOpen={() => setOpened(true)} />
                            <p className={`mt-4 text-xs tracking-widest uppercase ${event.cover_image_url ? 'text-white/70' : 'text-stone-400'}`}>
                                Davetiyeyi Acmak Icin Dokun
                            </p>
                        </motion.div>
                    </motion.div>
                ) : (
                    <motion.div
                        key="content"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.8 }}
                        className="mx-auto max-w-md px-6 py-16 relative z-10"
                    >
                        <FadeIn>
                            <p className="text-center text-xs tracking-[0.3em] uppercase text-stone-400 mb-4">{label}</p>
                        </FadeIn>
                        <AnimatedTitle text={event.host_names} className="text-center font-serif text-4xl text-stone-800 mb-2" />
                        <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: 48 }}
                            transition={{ delay: 1, duration: 0.8 }}
                            className="mx-auto my-8 h-px bg-stone-300"
                        />

                        <FadeIn delay={0.1}>
                            <div className="text-center mb-8">
                                <p className="text-sm text-stone-400 mb-1">{dayName}</p>
                                <p className="text-xl text-stone-800">{formattedDate}</p>
                                <p className="text-sm text-stone-500 mt-1">Saat {formattedTime}</p>
                            </div>
                        </FadeIn>

                        <FadeIn delay={0.15}>
                            <div className="grid grid-cols-4 gap-2 mb-12">
                                {[
                                    { label: 'Gun', value: countdown.days },
                                    { label: 'Saat', value: countdown.hours },
                                    { label: 'Dakika', value: countdown.minutes },
                                    { label: 'Saniye', value: countdown.seconds },
                                ].map((item) => (
                                    <motion.div
                                        key={item.label}
                                        whileHover={{ scale: 1.05 }}
                                        className="rounded-xl bg-white p-3 text-center shadow-sm"
                                    >
                                        <p className="text-2xl font-serif text-stone-800 tabular-nums">{item.value}</p>
                                        <p className="text-[10px] uppercase tracking-wide text-stone-400 mt-1">{item.label}</p>
                                    </motion.div>
                                ))}
                            </div>
                        </FadeIn>

                        {event.quote_text && (
                            <FadeIn>
                                <div className="mb-12 text-center">
                                    <p className="font-serif italic text-stone-600 leading-relaxed">"{event.quote_text}"</p>
                                </div>
                            </FadeIn>
                        )}

                        {(event.bride_name || event.groom_name) && (
                            <FadeIn>
                                <div className="mb-12 rounded-xl bg-white p-6 shadow-sm">
                                    <h2 className="text-center font-serif text-lg text-stone-800 mb-6">Aile</h2>
                                    <div className="space-y-6">
                                        {event.bride_name && (
                                            <div className="text-center">
                                                <p className="font-serif text-xl text-stone-800">{event.bride_name}</p>
                                                {(event.bride_father || event.bride_mother) && (
                                                    <p className="text-sm text-stone-500 mt-1">
                                                        {event.bride_father} {event.bride_father && event.bride_mother && '&'} {event.bride_mother}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                        {event.bride_name && event.groom_name && (
                                            <p className="text-center text-stone-300 font-serif text-lg">&</p>
                                        )}
                                        {event.groom_name && (
                                            <div className="text-center">
                                                <p className="font-serif text-xl text-stone-800">{event.groom_name}</p>
                                                {(event.groom_father || event.groom_mother) && (
                                                    <p className="text-sm text-stone-500 mt-1">
                                                        {event.groom_father} {event.groom_father && event.groom_mother && '&'} {event.groom_mother}
                                                    </p>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </FadeIn>
                        )}

                        {event.description && (
                            <FadeIn>
                                <p className="text-center leading-relaxed text-stone-600 mb-12">{event.description}</p>
                            </FadeIn>
                        )}

                        {event.location_name && (
                            <FadeIn>
                                <div className="mb-12 rounded-xl bg-white p-6 text-center shadow-sm">
                                    <p className="font-medium text-stone-800">{event.location_name}</p>
                                    {event.location_address && <p className="mt-1 text-sm text-stone-500">{event.location_address}</p>}
                                    {event.location_map_url && (
                                        <a
                                            href={event.location_map_url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="mt-3 inline-block text-sm text-stone-700 underline underline-offset-4"
                                        >
                                            Haritada Goster
                                        </a>
                                    )}
                                </div>
                            </FadeIn>
                        )}

                        {loveStory.length > 0 && (
                            <div className="mb-12">
                                <FadeIn>
                                    <h2 className="text-center font-serif text-lg text-stone-800 mb-6">Hikayemiz</h2>
                                </FadeIn>
                                <div className="space-y-4">
                                    {loveStory.map((item, i) => (
                                        <FadeIn key={item.id} delay={i * 0.1}>
                                            <div className="rounded-xl bg-white p-5 shadow-sm">
                                                <p className="text-xs uppercase tracking-wide text-stone-400 mb-2">{item.date_label}</p>
                                                <p className="text-sm leading-relaxed text-stone-600">{item.description}</p>
                                            </div>
                                        </FadeIn>
                                    ))}
                                </div>
                            </div>
                        )}

                        {event.bank_account_number && (
                            <FadeIn>
                                <div className="mb-12 rounded-xl bg-white p-6 text-center shadow-sm">
                                    <h2 className="font-serif text-lg text-stone-800 mb-2">Hediye</h2>
                                    <p className="text-sm text-stone-500 mb-4">
                                        Manevi degeriniz bizim icin yeterlidir, ancak dilerseniz asagidaki hesaba katkida bulunabilirsiniz.
                                    </p>
                                    <div className="rounded-lg bg-stone-50 p-4">
                                        <p className="text-sm text-stone-500">{event.bank_name}</p>
                                        <p className="font-medium text-stone-800 mt-1">{event.bank_account_name}</p>
                                        <p className="mt-2 font-mono text-sm text-stone-700 break-all">{event.bank_account_number}</p>
                                        <button
                                            onClick={copyIban}
                                            className="mt-3 rounded-full border border-stone-300 px-4 py-1.5 text-xs text-stone-600"
                                        >
                                            {copied ? 'Kopyalandi!' : 'Numarayi Kopyala'}
                                        </button>
                                    </div>
                                </div>
                            </FadeIn>
                        )}

                        <FadeIn>
                            <div className="rounded-xl bg-white p-6 shadow-sm">
                                <h2 className="text-center font-serif text-lg text-stone-800 mb-6">Katilim Bildirimi</h2>
                                {sent ? (
                                    <p className="text-center text-sm text-stone-600">Tesekkur ederiz, cevabiniz kaydedildi.</p>
                                ) : (
                                    <form onSubmit={handleGuestbookSubmit} className="space-y-4">
                                        <input
                                            type="text"
                                            value={guestName}
                                            onChange={(e) => setGuestName(e.target.value)}
                                            placeholder="Adiniz Soyadiniz"
                                            className="w-full rounded-lg border border-stone-200 px-4 py-3 text-stone-800 outline-none focus:border-stone-400"
                                        />
                                        <div className="grid grid-cols-2 gap-3">
                                            <button
                                                type="button"
                                                onClick={() => setAttending(true)}
                                                className={
                                                    attending === true
                                                        ? 'rounded-lg border border-stone-800 bg-stone-800 px-4 py-3 text-sm font-medium text-white'
                                                        : 'rounded-lg border border-stone-200 px-4 py-3 text-sm font-medium text-stone-600'
                                                }
                                            >
                                                Katiliyorum
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setAttending(false)}
                                                className={
                                                    attending === false
                                                        ? 'rounded-lg border border-stone-800 bg-stone-800 px-4 py-3 text-sm font-medium text-white'
                                                        : 'rounded-lg border border-stone-200 px-4 py-3 text-sm font-medium text-stone-600'
                                                }
                                            >
                                                Katilamiyorum
                                            </button>
                                        </div>
                                        <textarea
                                            value={message}
                                            onChange={(e) => setMessage(e.target.value)}
                                            rows={3}
                                            placeholder="Tebrik mesajiniz (opsiyonel)"
                                            className="w-full rounded-lg border border-stone-200 px-4 py-3 text-stone-800 outline-none focus:border-stone-400"
                                        />
                                        <button
                                            type="submit"
                                            disabled={sending}
                                            className="w-full rounded-lg bg-stone-800 py-3 text-sm font-medium text-white disabled:opacity-50"
                                        >
                                            {sending ? 'Gonderiliyor...' : 'Gonder'}
                                        </button>
                                    </form>
                                )}
                            </div>
                        </FadeIn>
                    </motion.div>
                )}
            </AnimatePresence>
        </main>
    )
}