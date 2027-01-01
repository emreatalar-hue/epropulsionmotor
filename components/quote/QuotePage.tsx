import Nav from '../Nav';
import Crumbs from '../Crumbs';
import QuoteForm from './QuoteForm';
import { QUOTE_MODELS } from '@/lib/quote';
import { EMAIL, HOURS, PHONE, PHONE_TEL, WA_GENERAL, WHATSAPP } from '@/lib/site';

export default function QuotePage() {
  return (
    <div className="pg">
      <Nav solid />
      <section className="band soft">
        <div className="wrap qpage">
          <div>
            <Crumbs name="Teklif al" path="/teklif" />
            <span className="k">Teklif ve danışma</span>
            <h1>Teknenize uygun motor için teklif alın</h1>
            <p className="lead">Formu doldurun; teknenize ve kullanımınıza göre model, şaft boyu, batarya ve kumanda önerisiyle birlikte fiyat teklifi gönderelim.</p>
            <ol className="qsteps">
              <li><strong>Formu WhatsApp ile gönderin.</strong> Tekne tipi ve boyu en önemli iki bilgi.</li>
              <li><strong>Size dönelim.</strong> Mesajınız WhatsApp hattımıza gelir; mesai saatlerinde aynı gün yanıtlarız.</li>
              <li><strong>Teklifinizi alın.</strong> Gerekirse ayna yüksekliği ve batarya ihtiyacını birlikte netleştiririz.</li>
            </ol>
            <div className="qcontact">
              <span>Telefon: <a href={`tel:${PHONE_TEL}`}>{PHONE}</a></span>
              <span>WhatsApp: <a href={WA_GENERAL} target="_blank" rel="noopener">{WHATSAPP}</a></span>
              <span>E-posta: <a href={`mailto:${EMAIL}`}>{EMAIL}</a></span>
              <span>{HOURS}</span>
            </div>
          </div>
          <div className="qcard">
            <QuoteForm models={QUOTE_MODELS} idPrefix="qp" />
          </div>
        </div>
      </section>
    </div>
  );
}
