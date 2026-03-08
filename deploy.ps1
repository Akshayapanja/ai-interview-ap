# Vercel Deployment Script
# Make sure you have a Vercel token from https://vercel.com/account/tokens

param(
    [Parameter(Mandatory=$true)]
    [string]$VercelToken
)

Write-Host "Deploying to Vercel..." -ForegroundColor Green

# Set Vercel token as environment variable
$env:VERCEL_TOKEN = $VercelToken

# Deploy to production
npx vercel --prod --yes --token $VercelToken

Write-Host "`nDeployment complete!" -ForegroundColor Green
