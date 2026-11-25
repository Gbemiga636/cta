import './styles.css'

// Mobile menu
const menuBtn = document.getElementById('menu-btn')
const mobileMenu = document.getElementById('mobile-menu')

if (menuBtn && mobileMenu) {
  menuBtn.addEventListener('click', function () {
    menuBtn.classList.toggle('open')
    mobileMenu.classList.toggle('open')
  })

  document.querySelectorAll('.mobile-link').forEach(function (link) {
    link.addEventListener('click', function () {
      menuBtn.classList.remove('open')
      mobileMenu.classList.remove('open')
    })
  })
}

// Formspree lead form
const leadForm = document.getElementById('lead-form')
const formStatus = document.getElementById('form-status')

if (leadForm) {
  leadForm.addEventListener('submit', async function (e) {
    e.preventDefault()

    const submitBtn = leadForm.querySelector('button[type="submit"]')
    if (submitBtn) submitBtn.disabled = true
    if (formStatus) {
      formStatus.textContent = 'Sending...'
      formStatus.className = 'form-status'
    }

    try {
      const response = await fetch(leadForm.action, {
        method: 'POST',
        body: new FormData(leadForm),
        headers: { Accept: 'application/json' },
      })

      if (!response.ok) throw new Error('Form submit failed')

      leadForm.reset()
      if (formStatus) {
        formStatus.textContent = 'Thank you! We will contact you soon.'
        formStatus.className = 'form-status success'
      }

      if (typeof window.gtag === 'function') {
        window.gtag('event', 'generate_lead', {
          cta_location: 'lead_form',
          method: 'formspree',
        })
      }
    } catch (err) {
      if (formStatus) {
        formStatus.textContent = 'Something went wrong. Please try again or WhatsApp us.'
        formStatus.className = 'form-status error'
      }
    } finally {
      if (submitBtn) submitBtn.disabled = false
    }
  })
}

// Google Ads WhatsApp conversion + GA4 click tracking
// Paste the label from Google Ads → Goals → "WhatsApp click - Landing page" → Tag setup
const WHATSAPP_CONVERSION_LABEL = ''
const ADS_PHONE_SEND_TO = 'AW-10978179511/dDNrCKiZ7YIcELfz5vIo'

function isWhatsAppLink(href) {
  return /wa\.me|wa\.link|api\.whatsapp\.com/.test(href)
}

function getClickEventName(href) {
  if (isWhatsAppLink(href)) return 'whatsapp_click'
  if (href.startsWith('tel:')) return 'phone_call_click'
  if (href.startsWith('#')) return 'nav_click'
  return 'outbound_click'
}

document.addEventListener('click', function (e) {
  const link = e.target.closest('a')
  if (!link || typeof window.gtag !== 'function') return

  const href = link.href || link.getAttribute('href') || ''

  if (isWhatsAppLink(href) && WHATSAPP_CONVERSION_LABEL) {
    window.gtag('event', 'conversion', {
      send_to: 'AW-10978179511/' + WHATSAPP_CONVERSION_LABEL,
    })
  }

  if (href.startsWith('tel:')) {
    window.gtag('event', 'conversion', {
      send_to: ADS_PHONE_SEND_TO,
    })
  }

  window.gtag('event', getClickEventName(href), {
    cta_location: link.dataset.cta || 'unlabeled',
    link_text: (link.textContent || '').trim().replace(/\s+/g, ' '),
    link_url: href,
  })
})

// Scroll fade-in animations
const scrollElements = document.querySelectorAll('.scroll-animate')

const observer = new IntersectionObserver(
  function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible')
        observer.unobserve(entry.target)
      }
    })
  },
  { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
)

scrollElements.forEach(function (el) {
  // Skip hero top-level blocks — they animate on page load via CSS
  if (el.closest('.hero-text-block') || el.closest('.hero-image-col')) return
  observer.observe(el)
})
