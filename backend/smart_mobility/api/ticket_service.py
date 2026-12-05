import base64
import io
import json
import os
import qrcode
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from PIL import Image, ImageDraw, ImageFont


def _get_private_key() -> Ed25519PrivateKey:
    priv_b64 = os.environ.get("ED25519_PRIVATE_KEY", "").strip()
    if not priv_b64:
        raise ValueError("La variable ED25519_PRIVATE_KEY est manquante dans .env")
    raw_bytes = base64.b64decode(priv_b64)
    return Ed25519PrivateKey.from_private_bytes(raw_bytes)


def signer_donnees_vehicule(vehicule) -> dict:
    """
    Construit le payload officiel du véhicule et ajoute la signature cryptographique Ed25519.
    """
    chf = vehicule.chauffeur_principal
    chf_person = chf.personne

    if vehicule.categorie == "TUK_TUK":
        docs = {
            "lic": str(vehicule.date_expiration_licence) if vehicule.date_expiration_licence else None,
            "ass": str(vehicule.date_expiration_assurance) if vehicule.date_expiration_assurance else None,
            "vt": str(vehicule.date_expiration_visite_technique) if vehicule.date_expiration_visite_technique else None,
            "pat": vehicule.annee_patente,
        }
    else:
        docs = {
            "vig": vehicule.annee_vignette_communale,
            "vc": str(vehicule.date_expiration_visite_communale) if vehicule.date_expiration_visite_communale else None,
        }

    # Données canoniques à signer
    payload = {
        "num": vehicule.numero_municipal,
        "plaque": vehicule.plaque_immatriculation or "",
        "cat": vehicule.categorie,
        "nom": chf_person.nom,
        "prenom": chf_person.prenom,
        "cin": chf_person.numero_cin,
        "exp": str(vehicule.date_expiration_estimee) if vehicule.date_expiration_estimee else None,
        "docs": docs,
    }

    # Sérialisation déterministe (clés triées, sans espaces inutiles) pour la vérification mobile
    message_canonique = json.dumps(payload, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8")

    private_key = _get_private_key()
    signature = private_key.sign(message_canonique)
    payload["sig"] = base64.b64encode(signature).decode("utf-8")

    return payload


def generer_ticket_image_base64(vehicule) -> dict:
    """
    Génère le QR code signé + le ticket visuel complet (photo conducteur, identité, numéro véhicule, QR).
    Retourne les chaînes Base64 prêtes à l'emploi pour le frontend et l'impression.
    """
    qr_payload = signer_donnees_vehicule(vehicule)
    qr_texte = json.dumps(qr_payload, separators=(",", ":"), ensure_ascii=False)

    # 1. Génération du QR Code
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=8,
        border=2,
    )
    qr.add_data(qr_texte)
    qr.make(fit=True)
    qr_img = qr.make_image(fill_color="#0F172A", back_color="#FFFFFF").convert("RGB")

    # Buffer QR seul
    qr_buf = io.BytesIO()
    qr_img.save(qr_buf, format="PNG")
    qr_b64 = base64.b64encode(qr_buf.getvalue()).decode("utf-8")

    # 2. Création du Ticket / Carte officielle (680 x 380 px, charte #FFFDF9 / #334155 / #FDE047)
    W, H = 680, 380
    ticket = Image.new("RGB", (W, H), "#FFFDF9")
    draw = ImageDraw.Draw(ticket)

    # Bordure extérieure & bandeau d'en-tête
    draw.rectangle([0, 0, W - 1, H - 1], outline="#334155", width=4)
    draw.rectangle([0, 0, W, 64], fill="#334155")
    draw.rectangle([16, 14, 68, 50], fill="#FDE047")

    font_bold_lg = ImageFont.load_default()
    draw.text((28, 25), "501", fill="#334155", font=font_bold_lg)
    draw.text((84, 16), "COMMUNE URBAINE DE TOAMASINA", fill="#FFFDF9", font=font_bold_lg)
    draw.text((84, 36), "SMART MOBILITY 501 - CARTE DE CONTROLE", fill="#FDE047", font=font_bold_lg)

    # Photo du conducteur à gauche
    photo_box = (24, 86, 174, 256)
    draw.rectangle(photo_box, outline="#334155", width=2, fill="#E2E8F0")
    chf = vehicule.chauffeur_principal
    if chf.photo and os.path.exists(chf.photo.path):
        try:
            with Image.open(chf.photo.path) as p_img:
                p_img = p_img.convert("RGB").resize((146, 166))
                ticket.paste(p_img, (26, 88))
        except Exception:
            pass

    # Badge numéro municipal sous la photo
    draw.rectangle([24, 270, 174, 312], fill="#FDE047", outline="#334155", width=2)
    draw.text((40, 285), vehicule.numero_municipal, fill="#334155", font=font_bold_lg)

    # Informations centrales (Conducteur & Véhicule)
    chf_person = chf.personne
    x_info = 194
    draw.text((x_info, 90), f"CONDUCTEUR : {chf_person.nom.upper()} {chf_person.prenom}", fill="#0F172A", font=font_bold_lg)
    draw.text((x_info, 118), f"CIN : {chf_person.numero_cin}", fill="#334155", font=font_bold_lg)
    draw.text((x_info, 146), f"CATEGORIE : {vehicule.get_categorie_display()}", fill="#334155", font=font_bold_lg)
    draw.text((x_info, 174), f"PLAQUE : {vehicule.plaque_immatriculation or 'N/A'}", fill="#334155", font=font_bold_lg)
    draw.text((x_info, 202), f"CHASSIS : {vehicule.numero_chassis}", fill="#334155", font=font_bold_lg)

    exp_txt = vehicule.date_expiration_estimee.strftime("%d/%m/%Y") if vehicule.date_expiration_estimee else "—"
    draw.text((x_info, 236), f"VALIDITE MAX : {exp_txt}", fill="#0F172A", font=font_bold_lg)

    # QR Code signé à droite
    qr_resized = qr_img.resize((210, 210))
    ticket.paste(qr_resized, (446, 86))
    draw.text((466, 304), "SIGNATURE ED25519", fill="#334155", font=font_bold_lg)

    # Pied de carte
    draw.line([(20, 336), (W - 20, 336)], fill="#CBD5E1", width=2)
    draw.text((24, 348), f"Token: {vehicule.qr_token_vehicule} | Controle terrain CUT Toamasina I", fill="#64748B", font=font_bold_lg)

    ticket_buf = io.BytesIO()
    ticket.save(ticket_buf, format="PNG")
    ticket_b64 = base64.b64encode(ticket_buf.getvalue()).decode("utf-8")

    return {
        "qrPayload": qr_payload,
        "qrCodeBase64": f"data:image/png;base64,{qr_b64}",
        "ticketImageBase64": f"data:image/png;base64,{ticket_b64}",
        "publicKey": os.environ.get("ED25519_PUBLIC_KEY", ""),
    }
