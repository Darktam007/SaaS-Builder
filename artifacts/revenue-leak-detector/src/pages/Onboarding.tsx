import React, { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { 
  Building2, 
  Megaphone, 
  Briefcase, 
  Laptop, 
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  Plug,
  Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { useCreateOnboardingProfile, useGetOnboardingStatus } from "@workspace/api-client-react";

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [, setLocation] = useLocation();
  const { data: status, isLoading: statusLoading } = useGetOnboardingStatus();
  
  const createProfile = useCreateOnboardingProfile();

  const [formData, setFormData] = useState({
    role: "",
    businessName: "",
    industry: "",
    description: "",
    website: "",
    revenueGoal: "",
    primaryObjective: ""
  });

  const handleNext = () => setStep(s => s + 1);

  const handleSubmitProfile = async () => {
    try {
      await createProfile.mutateAsync({
        data: {
          role: formData.role as any,
          businessName: formData.businessName,
          industry: formData.industry,
          description: formData.description,
          website: formData.website,
          revenueGoal: formData.revenueGoal ? parseInt(formData.revenueGoal) : undefined,
          primaryObjective: formData.primaryObjective,
          onboardingStep: 3,
          onboardingComplete: false
        }
      });
      handleNext();
    } catch (e) {
      console.error(e);
    }
  };

  const completeOnboarding = async () => {
    setStep(4);
    setTimeout(() => {
      setLocation("/dashboard");
    }, 2000);
  };

  if (statusLoading) return null;
  if (status?.complete) {
    setLocation("/dashboard");
    return null;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center p-6 max-w-4xl mx-auto w-full">
        {step === 1 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full">
            <div className="text-center mb-10">
              <h1 className="text-4xl font-bold mb-4">Welcome to Revenue Leak Detector</h1>
              <p className="text-xl text-muted-foreground">To personalize your experience, what best describes your role?</p>
            </div>
            <div className="grid md:grid-cols-2 gap-4">
              {[
                { id: "business_owner", icon: Building2, title: "Business Owner", desc: "I run a company and want to maximize revenue" },
                { id: "marketing_professional", icon: Megaphone, title: "Marketing Professional", desc: "I manage campaigns and funnels" },
                { id: "agency", icon: Briefcase, title: "Agency", desc: "I manage revenue for multiple clients" },
                { id: "freelancer", icon: Laptop, title: "Freelancer", desc: "I consult on growth and conversion" }
              ].map(role => (
                <Card 
                  key={role.id} 
                  className={`cursor-pointer transition-all hover:border-primary/50 ${formData.role === role.id ? 'border-primary ring-1 ring-primary' : ''}`}
                  onClick={() => setFormData({...formData, role: role.id})}
                >
                  <CardContent className="p-6 flex items-start gap-4">
                    <div className="p-3 bg-primary/10 rounded-lg text-primary">
                      <role.icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-lg">{role.title}</h3>
                      <p className="text-muted-foreground">{role.desc}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="mt-10 flex justify-end">
              <Button size="lg" disabled={!formData.role} onClick={handleNext}>
                Continue <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-2xl">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold mb-2">Tell us about your business</h2>
              <p className="text-muted-foreground">We'll use this to tailor our AI analysis to your specific needs.</p>
            </div>
            <div className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="businessName">Business Name *</Label>
                <Input 
                  id="businessName" 
                  value={formData.businessName} 
                  onChange={e => setFormData({...formData, businessName: e.target.value})} 
                  placeholder="Acme Corp" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="industry">Industry</Label>
                <Select value={formData.industry} onValueChange={v => setFormData({...formData, industry: v})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select industry" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ecommerce">E-Commerce</SelectItem>
                    <SelectItem value="saas">SaaS</SelectItem>
                    <SelectItem value="agency">Agency</SelectItem>
                    <SelectItem value="consulting">Consulting</SelectItem>
                    <SelectItem value="retail">Retail</SelectItem>
                    <SelectItem value="healthcare">Healthcare</SelectItem>
                    <SelectItem value="finance">Finance</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="website">Website URL</Label>
                <Input 
                  id="website" 
                  value={formData.website} 
                  onChange={e => setFormData({...formData, website: e.target.value})} 
                  placeholder="https://example.com" 
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="revenueGoal">Monthly Revenue Goal</Label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-muted-foreground">$</span>
                  <Input 
                    id="revenueGoal" 
                    type="number"
                    className="pl-8"
                    value={formData.revenueGoal} 
                    onChange={e => setFormData({...formData, revenueGoal: e.target.value})} 
                    placeholder="100000" 
                  />
                </div>
              </div>
            </div>
            <div className="mt-10 flex justify-between">
              <Button variant="ghost" onClick={() => setStep(1)}>Back</Button>
              <Button size="lg" disabled={!formData.businessName || createProfile.isPending} onClick={handleSubmitProfile}>
                {createProfile.isPending ? "Saving..." : "Continue"} <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full">
            <div className="text-center mb-10">
              <h2 className="text-3xl font-bold mb-2">Connect Your Data</h2>
              <p className="text-muted-foreground">The more data we have, the more leaks we can find.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              <Card className="text-center p-6 flex flex-col items-center justify-between">
                <div className="mb-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 text-primary">
                    <Plug className="w-6 h-6" />
                  </div>
                  <h3 className="font-semibold mb-2">Connect Accounts</h3>
                  <p className="text-sm text-muted-foreground">Link Stripe, Google Ads, Meta, and Shopify securely.</p>
                </div>
                <Button className="w-full" variant="outline" onClick={completeOnboarding}>Connect Integrations</Button>
              </Card>
              <Card className="text-center p-6 flex flex-col items-center justify-between border-primary/20">
                <div className="mb-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 text-primary">
                    <CheckSquare className="w-6 h-6" />
                  </div>
                  <h3 className="font-semibold mb-2">Manual Setup</h3>
                  <p className="text-sm text-muted-foreground">I'll enter my revenue data and metrics manually.</p>
                </div>
                <Button className="w-full" onClick={completeOnboarding}>Proceed Manually</Button>
              </Card>
              <Card className="text-center p-6 flex flex-col items-center justify-between">
                <div className="mb-4">
                  <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mx-auto mb-4 text-muted-foreground">
                    <ArrowRight className="w-6 h-6" />
                  </div>
                  <h3 className="font-semibold mb-2">Skip for Now</h3>
                  <p className="text-sm text-muted-foreground">Explore the dashboard with demo data first.</p>
                </div>
                <Button className="w-full" variant="ghost" onClick={completeOnboarding}>Skip</Button>
              </Card>
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center w-full max-w-md">
            <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-8 relative">
              <motion.div
                className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              />
              <Zap className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-2xl font-bold mb-4">Generating your personalized dashboard...</h2>
            <p className="text-muted-foreground">Configuring AI analysis models for {formData.businessName || "your business"}</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}