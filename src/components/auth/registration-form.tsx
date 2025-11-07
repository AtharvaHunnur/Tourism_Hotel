"use client";

import { useState, useRef, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import {
  Building2,
  Camera,
  CheckCircle,
  FileUp,
  Loader2,
  User,
  Image as ImageIcon,
  Video,
  Hotel,
  Clapperboard,
  CookingPot,
  Utensils,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Alert, AlertTitle, AlertDescription } from "@/components/ui/alert";
import Image from "next/image";

const step1Schema = z.object({
  hotelName: z.string().min(3, "Hotel name must be at least 3 characters."),
  location: z.string().min(2, "Location is required."),
  address: z.string().min(10, "Full address is required."),
  ownerName: z.string().min(2, "Owner name is required."),
  ownerContact: z
    .string()
    .refine((value) => /^\d{10}$/.test(value), "Must be a valid 10-digit phone number."),
  idProof: z.any().refine((file) => file?.length == 1, "ID Proof is required."),
});

const step2Schema = z.object({
  frontView: z.any().refine((file) => file?.length == 1, "Front view photo is required."),
  roomPhotos: z.any().refine((files) => files?.length > 0, "At least one room photo is required."),
  kitchenPhoto: z.any().refine((file) => file?.length == 1, "Kitchen photo is required."),
  diningPhoto: z.any().refine((file) => file?.length == 1, "Dining area photo is required."),
  videoTour: z.any().optional(),
});

const formSchema = step1Schema.merge(step2Schema);

type FormValues = z.infer<typeof formSchema>;

const steps = [
  { id: 1, name: "Hotel Information", fields: Object.keys(step1Schema.shape) as (keyof z.infer<typeof step1Schema>)[] },
  { id: 2, name: "Property Media", fields: Object.keys(step2Schema.shape) as (keyof z.infer<typeof step2Schema>)[] },
  { id: 3, name: "Submission" },
];

const FilePreview = ({ file }: { file: File }) => {
    const [preview, setPreview] = useState<string | null>(null);
    useEffect(() => {
        const reader = new FileReader();
        reader.onloadend = () => {
            setPreview(reader.result as string);
        };
        reader.readAsDataURL(file);
        return () => { setPreview(null); };
    }, [file]);
    
    if (!preview) return <Skeleton className="w-24 h-24 rounded-md" />;

    if (file.type.startsWith("image/")) {
        return <Image src={preview} alt={file.name} width={96} height={96} className="w-24 h-24 object-cover rounded-md" />;
    }
    
    return (
        <div className="w-24 h-24 rounded-md bg-muted flex flex-col items-center justify-center text-center p-1">
            <Clapperboard className="w-8 h-8 text-muted-foreground" />
            <span className="text-xs text-muted-foreground mt-1 truncate">{file.name}</span>
        </div>
    );
};

export function RegistrationForm() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | undefined>(undefined);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(currentStep === 1 ? step1Schema : step2Schema),
    mode: "onChange",
  });

  const { trigger, setValue, watch } = form;
  
  const watchedFiles = watch(["idProof", "frontView", "roomPhotos", "kitchenPhoto", "diningPhoto", "videoTour"]);

  useEffect(() => {
    let stream: MediaStream;
    const getCameraPermission = async () => {
      if (!isCameraOpen) return;
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error("Error accessing camera:", error);
        setHasCameraPermission(false);
        toast({
          variant: "destructive",
          title: "Camera Access Denied",
          description: "Please enable camera permissions in your browser settings.",
        });
      }
    };

    getCameraPermission();

    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [isCameraOpen, toast]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext("2d");
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/png");
        setCapturedImage(dataUrl);
      }
    }
  };
  
  const handleUsePhoto = () => {
    if (capturedImage) {
        fetch(capturedImage)
            .then(res => res.blob())
            .then(blob => {
                const file = new File([blob], "id-proof.png", { type: "image/png" });
                const dataTransfer = new DataTransfer();
                dataTransfer.items.add(file);
                setValue("idProof", dataTransfer.files, { shouldValidate: true });
                setIsCameraOpen(false);
                setCapturedImage(null);
                toast({
                    title: "ID Photo Captured",
                    description: "The captured photo has been set as your ID proof.",
                });
            });
    }
};

  const nextStep = async () => {
    const fields = steps[currentStep - 1].fields as FieldPath<FormValues>[];
    const output = await trigger(fields, { shouldFocus: true });

    if (!output) return;

    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    setIsLoading(true);
    console.log("Form submitted with values:", values);
    
    setTimeout(() => {
        setIsLoading(false);
        setCurrentStep(3);
    }, 1500)
  };
  
  const MediaUploadField = ({ name, label, description, icon: Icon, multiple = false, accept="image/*" }: { name: keyof FormValues, label: string, description?: string, icon: React.ElementType, multiple?: boolean, accept?: string }) => {
    const files = watch(name) as FileList | undefined;

    return (
      <FormField
        control={form.control}
        name={name}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="flex items-center gap-2"><Icon className="w-5 h-5 text-primary" /> {label}</FormLabel>
            <div className="flex items-center gap-4">
              <FormControl>
                <Input type="file" accept={accept} multiple={multiple} onChange={(e) => field.onChange(e.target.files)} className="flex-grow" />
              </FormControl>
            </div>
            {description && <FormDescription>{description}</FormDescription>}
            <FormMessage />
            {files && files.length > 0 && (
                <div className="flex gap-2 flex-wrap mt-2">
                    {Array.from(files).map((file, index) => (
                        <div key={index} className="relative">
                           <FilePreview file={file} />
                        </div>
                    ))}
                </div>
            )}
          </FormItem>
        )}
      />
    );
};


  return (
    <>
      <Card className="w-full max-w-3xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl">Hotel Registration</CardTitle>
          <CardDescription>
            Follow the steps to register your property with LodgingLink.
          </CardDescription>
          <div className="flex items-center gap-4 pt-4">
            <span className="text-sm font-medium text-muted-foreground">Step {currentStep} of {steps.length - 1}: {steps[currentStep - 1].name}</span>
            <Progress value={(currentStep / (steps.length -1) * 100)} className="flex-1" />
          </div>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {currentStep === 1 && (
                <div className="space-y-4 animate-in fade-in-50">
                  <h3 className="text-lg font-medium flex items-center gap-2"><Building2 className="w-5 h-5 text-primary" /> Hotel Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={form.control} name="hotelName" render={({ field }) => <FormItem><FormLabel>Hotel Name</FormLabel><FormControl><Input placeholder="e.g., The Grand Hotel" {...field} /></FormControl><FormMessage /></FormItem>} />
                    <FormField control={form.control} name="location" render={({ field }) => <FormItem><FormLabel>City/Location</FormLabel><FormControl><Input placeholder="e.g., New York" {...field} /></FormControl><FormMessage /></FormItem>} />
                  </div>
                  <FormField control={form.control} name="address" render={({ field }) => <FormItem><FormLabel>Full Address</FormLabel><FormControl><Textarea placeholder="123 Main St, New York, NY 10001" {...field} /></FormControl><FormMessage /></FormItem>} />
                  
                  <h3 className="text-lg font-medium pt-4 flex items-center gap-2"><User className="w-5 h-5 text-primary" /> Owner Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField control={form.control} name="ownerName" render={({ field }) => <FormItem><FormLabel>Owner's Full Name</FormLabel><FormControl><Input placeholder="John Doe" {...field} /></FormControl><FormMessage /></FormItem>} />
                    <FormField control={form.control} name="ownerContact" render={({ field }) => <FormItem><FormLabel>Owner's Contact</FormLabel><FormControl><Input type="tel" placeholder="1234567890" {...field} /></FormControl><FormMessage /></FormItem>} />
                  </div>
                   <FormField control={form.control} name="idProof" render={({ field: { onChange, value, ...rest }}) => (
                    <FormItem>
                      <FormLabel>ID Proof</FormLabel>
                      <div className="flex items-center gap-4">
                        <FormControl className="flex-grow">
                          <Input type="file" onChange={(e) => onChange(e.target.files)} {...rest} accept="image/*,.pdf" />
                        </FormControl>
                        <Button type="button" variant="outline" onClick={() => setIsCameraOpen(true)}>
                            <Camera className="mr-2 h-4 w-4" />
                            Take Photo
                        </Button>
                      </div>
                      <FormDescription>
                        {value?.[0]?.name ? `Selected file: ${value[0].name}` : "Upload a valid government-issued ID (PDF, JPG, PNG)."}
                      </FormDescription>
                      <FormMessage />
                       {value?.[0] && value[0].type.startsWith("image/") && (
                            <div className="mt-2">
                               <FilePreview file={value[0]} />
                            </div>
                        )}
                    </FormItem>
                   )} />
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-8 animate-in fade-in-50">
                    <MediaUploadField name="frontView" label="Hotel Front View" icon={Hotel} />
                    <MediaUploadField name="roomPhotos" label="Room Photos" description="Upload one or more photos of your rooms." icon={ImageIcon} multiple />
                    <MediaUploadField name="kitchenPhoto" label="Kitchen Photo" icon={CookingPot} />
                    <MediaUploadField name="diningPhoto" label="Dining Area Photo" icon={Utensils} />
                    <MediaUploadField name="videoTour" label="Video Tour (Optional)" description="Upload a short video tour of your property (max 50MB)." icon={Clapperboard} accept="video/mp4,video/quicktime" />
                </div>
              )}

              {currentStep === 3 && (
                  <div className="flex flex-col items-center justify-center text-center p-8 animate-in fade-in-50">
                      <CheckCircle className="w-16 h-16 text-green-500 mb-4" />
                      <h2 className="text-2xl font-bold mb-2">Registration Submitted!</h2>
                      <p className="text-muted-foreground max-w-md mx-auto">
                          Thank you for registering your property. Our team will review your details and documents. You will receive your login credentials via email once the verification is complete.
                      </p>
                      <Button onClick={() => router.push('/login')} className="mt-8">
                          Back to Login
                      </Button>
                  </div>
              )}

            </form>
          </Form>
        </CardContent>
        {currentStep < 3 && (
          <CardFooter className="flex justify-between">
            <Button variant="outline" onClick={prevStep} disabled={currentStep === 1}>
              Back
            </Button>
            {currentStep === 1 && <Button onClick={nextStep}>Next</Button>}
            {currentStep === 2 && (
              <Button onClick={form.handleSubmit(onSubmit)} disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Submit for Verification
              </Button>
            )}
          </CardFooter>
        )}
      </Card>
      <Dialog open={isCameraOpen} onOpenChange={setIsCameraOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Take ID Photo</DialogTitle>
          </DialogHeader>
          <div className="relative">
            {hasCameraPermission === false && (
              <Alert variant="destructive">
                <AlertTitle>Camera Access Required</AlertTitle>
                <AlertDescription>
                  Please allow camera access in your browser to use this feature.
                </AlertDescription>
              </Alert>
            )}
            {hasCameraPermission === undefined && (
                <div className="w-full aspect-video flex items-center justify-center">
                    <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                </div>
            )}
            {hasCameraPermission && !capturedImage && (
                 <video ref={videoRef} className="w-full aspect-video rounded-md" autoPlay muted />
            )}
             {capturedImage && <img src={capturedImage} alt="Captured ID" className="w-full aspect-video rounded-md" />}
            <canvas ref={canvasRef} className="hidden" />
          </div>
          <DialogFooter>
            {capturedImage ? (
                <>
                    <Button variant="outline" onClick={() => setCapturedImage(null)}>Retake</Button>
                    <Button onClick={handleUsePhoto}>Use Photo</Button>
                </>
            ) : (
                <Button onClick={handleCapture} disabled={!hasCameraPermission}>
                    <Camera className="mr-2 h-4 w-4" />
                    Capture
                </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
