import { useState, useEffect } from "react"
import styled, { keyframes } from "styled-components"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useNavigate } from "react-router-dom"
import { Button } from "../components/ui/button"
import { Input } from "../components/ui/input"
import { Form, FormControl, FormField, FormItem } from "../components/ui/form"
import { Lock, Loader2, Eye, EyeOff, AlertCircle, User } from "lucide-react"
import { AuthError } from "../api/auth"
import { motion, AnimatePresence, easeOut } from "framer-motion"
import { useAuth } from "../contexts/AuthContext"
import logo from '/images/LogoEmpacadora.jpg'

// ── Tokens ───────────────────────────────────────────────
const T = {
  ink1:         '#1c1917',
  ink2:         '#57534e',
  ink3:         '#a8a29e',
  surface:      '#fafaf9',
  surfaceInput: '#f0f0ef',
  borderStd:    'rgba(0,0,0,0.10)',
  borderFocus:  '#16a34a',
  brandDark:    '#0f2419',
  brandAccent:  '#16a34a',
  brandLight:   '#bbf7d0',
  brandMuted:   'rgba(187,247,208,0.45)',
  error:        '#dc2626',
  errorBg:      'rgba(220,38,38,0.08)',
  errorBorder:  'rgba(220,38,38,0.25)',
}

// ── Keyframes ────────────────────────────────────────────
const spin = keyframes`
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
`

// ── Layout ───────────────────────────────────────────────
const PageWrapper = styled.div`
  display: flex;
  min-height: 100vh;
  background: ${T.brandDark};
  overflow: hidden;

  @media (max-width: 767px) {
    flex-direction: column;
  }
`

const BrandPanel = styled(motion.div)`
  flex: 0 0 42%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 3rem;
  position: relative;
  overflow: hidden;

  /* Diamond grid — evoca redes de clasificación */
  background-image:
    repeating-linear-gradient(
      45deg,
      rgba(255,255,255,0.025) 0px,
      rgba(255,255,255,0.025) 1px,
      transparent 1px,
      transparent 48px
    ),
    repeating-linear-gradient(
      -45deg,
      rgba(255,255,255,0.025) 0px,
      rgba(255,255,255,0.025) 1px,
      transparent 1px,
      transparent 48px
    );

  /* Círculo decorativo inferior */
  &::after {
    content: '';
    position: absolute;
    bottom: -100px;
    right: -100px;
    width: 360px;
    height: 360px;
    border-radius: 50%;
    background: rgba(22,163,74,0.07);
    pointer-events: none;
  }

  @media (max-width: 767px) {
    flex: 0 0 auto;
    flex-direction: row;
    align-items: center;
    gap: 1rem;
    padding: 1.75rem 1.5rem;
  }
`

const BrandCenter = styled.div`
  display: flex;
  flex-direction: column;
  margin: auto 0;

  @media (max-width: 767px) {
    flex-direction: row;
    align-items: center;
    gap: 0.875rem;
    margin: 0;
  }
`

const LogoMark = styled.div`
  width: 60px;
  height: 60px;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid rgba(187,247,208,0.18);
  margin-bottom: 2rem;
  background: rgba(255,255,255,0.06);
  flex-shrink: 0;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  @media (max-width: 767px) {
    width: 38px;
    height: 38px;
    border-radius: 9px;
    margin-bottom: 0;
  }
`

const BrandName = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  color: ${T.brandLight};
  letter-spacing: -0.025em;
  margin: 0 0 0.625rem;
  line-height: 1.2;

  @media (max-width: 767px) {
    font-size: 1rem;
    margin: 0;
  }
`

const BrandTagline = styled.p`
  font-size: 0.875rem;
  color: ${T.brandMuted};
  line-height: 1.6;
  max-width: 240px;
  margin: 0;

  @media (max-width: 767px) {
    display: none;
  }
`

const BrandFooter = styled.div`
  @media (max-width: 767px) {
    display: none;
  }
`

const BrandVersion = styled.span`
  font-size: 0.6875rem;
  color: rgba(187,247,208,0.25);
  letter-spacing: 0.04em;
`

// ── Form panel ───────────────────────────────────────────
const FormPanel = styled(motion.div)`
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${T.surface};
  padding: 3rem 2rem;
  border-radius: 20px 0 0 20px;

  @media (max-width: 767px) {
    border-radius: 20px 20px 0 0;
    padding: 2.5rem 1.5rem 3rem;
    align-items: flex-start;
  }
`

const FormContainer = styled.div`
  width: 100%;
  max-width: 360px;
`

const FormHeader = styled.div`
  margin-bottom: 2.5rem;
`

const AccessLabel = styled.p`
  font-size: 0.6875rem;
  font-weight: 600;
  color: ${T.brandAccent};
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin: 0 0 0.5rem;
`

const FormTitle = styled.h1`
  font-size: 1.75rem;
  font-weight: 600;
  color: ${T.ink1};
  letter-spacing: -0.03em;
  line-height: 1.15;
  margin: 0;
`

// ── Fields ───────────────────────────────────────────────
const FieldGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.125rem;
  margin-bottom: 1.5rem;
`

const FieldLabel = styled.label`
  display: block;
  font-size: 0.75rem;
  font-weight: 500;
  color: ${T.ink2};
  margin-bottom: 0.375rem;
  letter-spacing: 0.01em;
`

const InputWrapper = styled.div`
  position: relative;
`

const InputIcon = styled.div`
  position: absolute;
  left: 0.875rem;
  top: 50%;
  transform: translateY(-50%);
  color: ${T.ink3};
  display: flex;
  align-items: center;
  pointer-events: none;

  svg {
    width: 15px;
    height: 15px;
  }
`

const PasswordToggle = styled.button`
  position: absolute;
  right: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  padding: 0.25rem;
  cursor: pointer;
  color: ${T.ink3};
  display: flex;
  align-items: center;
  border-radius: 4px;
  transition: color 0.15s ease, background 0.15s ease;

  &:hover {
    color: ${T.ink1};
    background: rgba(0,0,0,0.05);
  }

  svg {
    width: 15px;
    height: 15px;
  }
`

const StyledInput = styled(Input)`
  padding-left: 2.75rem;
  background: ${T.surfaceInput};
  border: 1px solid ${T.borderStd};
  color: ${T.ink1};
  height: 44px;
  font-size: 0.875rem;
  border-radius: 8px;
  width: 100%;
  box-shadow: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;

  &:focus {
    outline: none;
    border-color: ${T.borderFocus};
    box-shadow: 0 0 0 3px rgba(22,163,74,0.12);
    background: white;
  }

  &::placeholder {
    color: ${T.ink3};
    font-size: 0.875rem;
  }

  &.error {
    border-color: ${T.error};
    &:focus {
      box-shadow: 0 0 0 3px rgba(220,38,38,0.10);
    }
  }
`

const FieldError = styled.p`
  font-size: 0.75rem;
  color: ${T.error};
  margin: 0.375rem 0 0;
`

const ErrorBanner = styled(motion.div)`
  background: ${T.errorBg};
  border: 1px solid ${T.errorBorder};
  color: ${T.error};
  padding: 0.625rem 0.875rem;
  border-radius: 8px;
  margin-bottom: 1.25rem;
  font-size: 0.8125rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  svg {
    flex-shrink: 0;
    width: 15px;
    height: 15px;
  }
`

const SpinningLoader = styled(Loader2)`
  animation: ${spin} 0.85s linear infinite;
`

const SubmitButton = styled(Button)`
  width: 100%;
  background: ${T.brandAccent};
  color: white;
  font-weight: 500;
  height: 44px;
  font-size: 0.875rem;
  border-radius: 8px;
  letter-spacing: 0.01em;
  gap: 0.5rem;
  transition: background 0.15s ease;

  &:hover:not(:disabled) {
    background: #15803d;
  }

  &:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
`

// ── Schema ───────────────────────────────────────────────
const formSchema = z.object({
  username: z.string().min(1, { message: "El nombre de usuario es requerido" }),
  password: z.string()
    .min(1, { message: "La contraseña es requerida" })
    .min(6, { message: "La contraseña debe tener al menos 6 caracteres" })
    .max(50, { message: "La contraseña no puede tener más de 50 caracteres" }),
})

type FormValues = z.infer<typeof formSchema>

// ── Component ────────────────────────────────────────────
export default function Login() {
  const navigate = useNavigate()
  const { login, isAuthenticated, user } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    if (isAuthenticated && user) {
      console.log('Login - Usuario ya autenticado, redirigiendo a home...')
      navigate('/home', { replace: true })
    }
  }, [isAuthenticated, user, navigate])

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { username: "", password: "" },
  })

  const onSubmit = async (data: FormValues) => {
    try {
      setIsLoading(true)
      setErrorMessage(null)
      form.clearErrors()

      console.log('Iniciando login...')
      const response = await login(data.username, data.password)
      console.log('Login exitoso:', response)

      if (response && response.token) {
        console.log('Token recibido, redirigiendo a home...')
        setTimeout(() => {
          console.log('Ejecutando navegación a /home...')
          navigate('/home', { replace: true })
        }, 100)
      }
    } catch (error: any) {
      console.error('Error en login:', error)
      const authError = error as AuthError

      if (authError.code === 'INVALID_CREDENTIALS') {
        form.setError('username', { type: 'manual', message: 'Usuario o contraseña incorrectos' })
        form.setError('password', { type: 'manual', message: 'Usuario o contraseña incorrectos' })
      } else {
        setErrorMessage(authError.message || 'Error al iniciar sesión')
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <PageWrapper>
      {/* ── Panel de marca ─────────────────────────────── */}
      <BrandPanel
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, ease: easeOut }}
      >
        <BrandCenter>
          <LogoMark>
            <img src={logo} alt="Empacadora" />
          </LogoMark>
          <div>
            <BrandName>Empacadora</BrandName>
            <BrandTagline>
              Sistema integral de control y gestión de empaque.
            </BrandTagline>
          </div>
        </BrandCenter>
        <BrandFooter>
          <BrandVersion>v1.0 — Solo usuarios autorizados</BrandVersion>
        </BrandFooter>
      </BrandPanel>

      {/* ── Panel de formulario ────────────────────────── */}
      <FormPanel
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.45, delay: 0.1, ease: easeOut }}
      >
        <FormContainer>
          <FormHeader>
            <AccessLabel>Acceso al sistema</AccessLabel>
            <FormTitle>Iniciar sesión</FormTitle>
          </FormHeader>

          <AnimatePresence>
            {errorMessage && (
              <ErrorBanner
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
              >
                <AlertCircle />
                {errorMessage}
              </ErrorBanner>
            )}
          </AnimatePresence>

          <Form {...form}>
            <form
              onSubmit={(e) => { e.preventDefault(); form.handleSubmit(onSubmit)(e) }}
              noValidate
            >
              <FieldGroup>
                {/* Usuario */}
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem>
                      <FieldLabel htmlFor="username">Usuario</FieldLabel>
                      <FormControl>
                        <InputWrapper>
                          <InputIcon><User /></InputIcon>
                          <StyledInput
                            id="username"
                            placeholder="Nombre de usuario"
                            className={form.formState.errors.username ? 'error' : ''}
                            {...field}
                          />
                        </InputWrapper>
                      </FormControl>
                      {form.formState.errors.username && (
                        <FieldError>{form.formState.errors.username.message}</FieldError>
                      )}
                    </FormItem>
                  )}
                />

                {/* Contraseña */}
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FieldLabel htmlFor="password">Contraseña</FieldLabel>
                      <FormControl>
                        <InputWrapper>
                          <InputIcon><Lock /></InputIcon>
                          <StyledInput
                            id="password"
                            type={showPassword ? "text" : "password"}
                            placeholder="Contraseña"
                            className={form.formState.errors.password ? 'error' : ''}
                            {...field}
                          />
                          <PasswordToggle
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                          >
                            {showPassword ? <EyeOff /> : <Eye />}
                          </PasswordToggle>
                        </InputWrapper>
                      </FormControl>
                      {form.formState.errors.password && (
                        <FieldError>{form.formState.errors.password.message}</FieldError>
                      )}
                    </FormItem>
                  )}
                />
              </FieldGroup>

              <SubmitButton type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <SpinningLoader size={15} />
                    Iniciando sesión...
                  </>
                ) : "Ingresar"}
              </SubmitButton>
            </form>
          </Form>
        </FormContainer>
      </FormPanel>
    </PageWrapper>
  )
}
