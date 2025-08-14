
"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

import { Card, CardContent } from "@/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";

const walkthroughSteps = [
  {
    title: "Scan and Verify Prescriptions",
    description: "Simply scan your prescription with your phone. Our smart system verifies it and ensures accuracy.",
    image: "https://i.imgur.com/E02igrP.png",
    hint: "phone scanning medication"
  },
  {
    title: "Find Pharmacies & Check Stock",
    description: "Easily locate nearby pharmacies and check if your medication is in stock before you go.",
    image: "https://i.imgur.com/R1cDHx4.png",
    hint: "pharmacy store map"
  },
  {
    title: "Manage Meds & Set Reminders",
    description: "Keep track of all your medications, manage schedules, and set helpful reminders for dosages and refills.",
    image: "https://i.imgur.com/UthTbW5.png",
    hint: "notification reminder calendar"
  },
  {
    title: "Welcome To Pharmalink",
    description: "Your all-in-one solution for managing prescriptions and accessing medication with ease. Let's get started.",
    image: "https://i.imgur.com/1yMgeQ0.png",
    hint: "happy person phone"
  },
];

export default function WalkthroughPage() {
  const [api, setApi] = React.useState<CarouselApi>();
  const [current, setCurrent] = React.useState(0);
  const router = useRouter();

  React.useEffect(() => {
    if (!api) {
      return;
    }

    setCurrent(api.selectedScrollSnap() + 1);

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap() + 1);
    });
  }, [api]);

  const handleNext = () => {
    if (api) {
      if (current === walkthroughSteps.length) {
        handleDone();
      } else {
        api.scrollNext();
      }
    }
  };

  const handleSkip = () => {
    handleDone();
  };

  const handleDone = () => {
    // After walkthrough, user should log in or sign up
    router.push('/login');
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4">
      <div className="w-full max-w-md mx-auto">
        <Carousel setApi={setApi} className="w-full">
          <CarouselContent>
            {walkthroughSteps.map((step, index) => (
              <CarouselItem key={index}>
                <div className="p-1">
                    <div className="flex flex-col items-center text-center gap-8">
                       <div className="w-full h-64 relative">
                            <Image
                                src={step.image}
                                alt={step.title}
                                fill
                                className="object-contain opacity-90"
                                data-ai-hint={step.hint}
                            />
                       </div>
                       <div className="space-y-2">
                        <h2 className="text-2xl font-bold">{step.title}</h2>
                        <p className="text-muted-foreground">
                          {step.description}
                        </p>
                       </div>
                    </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>

        <div className="flex items-center justify-center gap-2 py-8">
            {walkthroughSteps.map((_, i) => (
                <div key={i} className={`h-2 w-2 rounded-full transition-all ${current === i+1 ? 'w-4 bg-primary' : 'bg-muted'}`}></div>
            ))}
        </div>


        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={handleSkip}>Skip</Button>
          <Button onClick={handleNext}>
            {current === walkthroughSteps.length ? 'Continue to Login' : 'Next'}
          </Button>
        </div>
      </div>
    </div>
  );
}
